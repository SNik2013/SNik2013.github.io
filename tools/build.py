#!/usr/bin/env python3
"""Static site generator for ninkovslobodan.com.

Python 3 standard library only. Reads Markdown files with front matter from
content/, writes plain HTML pages into the repository root, which GitHub Pages
serves as-is. Run from anywhere:

    python3 tools/build.py            # build
    python3 tools/build.py --check    # validate content only, write nothing

See BUILD.md for the content model.
"""
from __future__ import annotations

import datetime as dt
import html
import json
import math
import os
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONTENT = ROOT / "content"
MANIFEST = ROOT / "tools" / ".generated"

SITE = {
    "url": "https://ninkovslobodan.com",
    "name": "Slobodan Ninkov",
    "email": "ninkovslobodan@gmail.com",
    "linkedin": "https://www.linkedin.com/in/slobodanninkov/",
    "github": "https://github.com/SNik2013",
    "home_title": "Slobodan Ninkov — Projects, Articles & Ideas",
    "home_description": (
        "Explore Slobodan Ninkov’s work and thinking in technical product development, "
        "software engineering, simulation, distributed systems and data science."
    ),
}

TYPES = {
    "project": {"dir": "projects", "label": "Project", "plural": "Projects"},
    "article": {"dir": "articles", "label": "Article", "plural": "Articles"},
    "idea": {"dir": "ideas", "label": "Idea", "plural": "Ideas"},
}

PROJECT_STATUSES = {"Experiment", "In development", "Prototype", "Completed", "Released", "Archived",
                    "In production", "Playable"}
IDEA_STATUSES = {"Open", "Exploring", "Validated", "Rejected", "Evolved into project"}

errors: list[str] = []


def err(msg: str) -> None:
    errors.append(msg)


# --------------------------------------------------------------------------------------
# Front matter: a small YAML subset (scalars, inline lists, block lists of scalars or
# flat mappings). Enough for hand-written content; no dependency on PyYAML.
# --------------------------------------------------------------------------------------

def _scalar(v: str):
    v = v.strip()
    if v == "" or v in ("~", "null"):
        return None
    if v in ("true", "false"):
        return v == "true"
    if len(v) >= 2 and v[0] == v[-1] and v[0] in "\"'":
        return v[1:-1]
    if v.startswith("[") and v.endswith("]"):
        inner = v[1:-1].strip()
        if not inner:
            return []
        parts, cur, q = [], "", None
        for ch in inner:
            if q:
                cur += ch
                if ch == q:
                    q = None
            elif ch in "\"'":
                q = ch
                cur += ch
            elif ch == ",":
                parts.append(cur)
                cur = ""
            else:
                cur += ch
        parts.append(cur)
        return [_scalar(p) for p in parts]
    if re.fullmatch(r"-?\d+", v):
        return int(v)
    return v


def parse_front_matter(text: str, src: str):
    if not text.startswith("---"):
        err(f"{src}: missing front matter")
        return {}, text
    end = text.find("\n---", 3)
    if end < 0:
        err(f"{src}: unterminated front matter")
        return {}, text
    block = text[3:end].strip("\n")
    body = text[end + 4:].lstrip("\n")
    data: dict = {}
    lines = block.split("\n")
    i = 0
    while i < len(lines):
        line = lines[i]
        if not line.strip() or line.lstrip().startswith("#"):
            i += 1
            continue
        m = re.match(r"^([A-Za-z_][\w-]*):\s*(.*)$", line)
        if not m:
            err(f"{src}: cannot parse front matter line: {line!r}")
            i += 1
            continue
        key, val = m.group(1), m.group(2)
        i += 1
        if val.strip():
            data[key] = _scalar(val)
            continue
        items = []
        while i < len(lines) and (lines[i].startswith((" ", "-")) or not lines[i].strip()):
            ln = lines[i]
            i += 1
            if not ln.strip():
                continue
            s = ln.strip()
            if s.startswith("- "):
                s = s[2:]
                km = re.match(r"^([A-Za-z_][\w-]*):\s+(.*)$", s)
                if km:
                    items.append({km.group(1): _scalar(km.group(2))})
                else:
                    items.append(_scalar(s))
            else:
                km = re.match(r"^([A-Za-z_][\w-]*):\s*(.*)$", s)
                if km and items and isinstance(items[-1], dict):
                    items[-1][km.group(1)] = _scalar(km.group(2))
                else:
                    err(f"{src}: cannot parse list line under {key}: {ln!r}")
        data[key] = items
    return data, body


# --------------------------------------------------------------------------------------
# Markdown: the subset the content uses. Block HTML passes through untouched.
# --------------------------------------------------------------------------------------

def esc(s) -> str:
    return html.escape(str(s), quote=True)


def slugify(s: str) -> str:
    s = re.sub(r"<[^>]+>", "", s).lower()
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return s or "section"


def inline(text: str) -> str:
    codes: list[str] = []

    def keep_code(m):
        codes.append(f"<code>{esc(m.group(1))}</code>")
        return f"\x00{len(codes) - 1}\x00"

    text = re.sub(r"`([^`]+)`", keep_code, text)
    text = html.escape(text, quote=False)
    text = re.sub(r"&amp;(#?\w+;)", r"&\1", text)  # allow explicit entities

    def img(m):
        alt, src, title = m.group(1), m.group(2), m.group(3)
        t = f' title="{esc(title)}"' if title else ""
        return f'<img src="{src}" alt="{alt}"{t} loading="lazy" decoding="async">'

    text = re.sub(r'!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)', img, text)

    def link(m):
        label, url = m.group(1), m.group(2)
        ext = url.startswith("http")
        rel = ' rel="noopener"' if ext else ""
        return f'<a href="{url}"{rel}>{label}</a>'

    text = re.sub(r"\[([^\]]+)\]\(([^)\s]+)\)", link, text)
    text = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", text)
    text = re.sub(r"(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])", r"<em>\1</em>", text)
    text = re.sub(r"(?<![\w_])_(?!\s)(.+?)(?<!\s)_(?![\w_])", r"<em>\1</em>", text)
    text = re.sub(r"\x00(\d+)\x00", lambda m: codes[int(m.group(1))], text)
    return text


BLOCK_HTML = re.compile(r"^<(/?)(div|figure|table|p|ul|ol|aside|section|h[1-6]|details|img|hr|blockquote|pre|dl|nav)\b", re.I)
LIST_RE = re.compile(r"^(\s*)([-*]|\d+\.)\s+(.*)$")


def markdown(src: str) -> str:
    lines = src.replace("\r\n", "\n").split("\n")
    out: list[str] = []
    para: list[str] = []
    i = 0

    def flush():
        if para:
            parts = []
            for j, ln in enumerate(para):
                hard = ln.endswith("  ") or ln.endswith("\\")
                t = inline(ln.rstrip().rstrip("\\").strip())
                parts.append(t + ("<br>" if hard and j < len(para) - 1 else ""))
            out.append("<p>" + " ".join(parts).replace("<br> ", "<br>\n") + "</p>")
            para.clear()

    while i < len(lines):
        line = lines[i]
        s = line.strip()
        if s.startswith("```"):
            flush()
            lang = s[3:].strip()
            i += 1
            code = []
            while i < len(lines) and not lines[i].strip().startswith("```"):
                code.append(lines[i])
                i += 1
            i += 1
            cls = f' class="language-{esc(lang)}"' if lang else ""
            out.append(f"<pre><code{cls}>{esc(chr(10).join(code))}</code></pre>")
            continue
        if not s:
            flush()
            i += 1
            continue
        if BLOCK_HTML.match(s) and not para:
            block = []
            while i < len(lines) and lines[i].strip():
                block.append(lines[i])
                i += 1
            out.append("\n".join(block))
            continue
        hm = re.match(r"^(#{1,6})\s+(.*?)\s*#*$", s)
        if hm:
            flush()
            level = len(hm.group(1))
            txt = inline(hm.group(2))
            out.append(f'<h{level} id="{slugify(hm.group(2))}">{txt}</h{level}>')
            i += 1
            continue
        if re.fullmatch(r"(-{3,}|\*{3,})", s):
            flush()
            out.append("<hr>")
            i += 1
            continue
        if s.startswith(">"):
            flush()
            quote = []
            while i < len(lines) and lines[i].strip().startswith(">"):
                quote.append(re.sub(r"^\s*>\s?", "", lines[i]))
                i += 1
            out.append("<blockquote>" + markdown("\n".join(quote)) + "</blockquote>")
            continue
        if s.startswith("|") and i + 1 < len(lines) and re.match(r"^\s*\|?\s*:?-{2,}", lines[i + 1]):
            flush()
            def cells(row):
                return [c.strip() for c in row.strip().strip("|").split("|")]
            head = cells(lines[i])
            i += 2
            rows = []
            while i < len(lines) and lines[i].strip().startswith("|"):
                rows.append(cells(lines[i]))
                i += 1
            t = ["<div class=\"table-wrap\"><table><thead><tr>"]
            t += [f'<th scope="col">{inline(c)}</th>' for c in head]
            t.append("</tr></thead><tbody>")
            for r in rows:
                t.append("<tr>" + "".join(f"<td>{inline(c)}</td>" for c in r) + "</tr>")
            t.append("</tbody></table></div>")
            out.append("".join(t))
            continue
        im = re.fullmatch(r'!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)', s)
        if im and not para:
            alt, srcp, cap = im.groups()
            fig = f'<figure><img src="{esc(srcp)}" alt="{esc(alt)}" loading="lazy" decoding="async">'
            if cap:
                fig += f"<figcaption>{inline(cap)}</figcaption>"
            out.append(fig + "</figure>")
            i += 1
            continue
        lm = LIST_RE.match(line)
        if lm and not para and len(lm.group(1)) == 0:
            ordered = lm.group(2)[0].isdigit()
            items: list[list[str]] = []
            while i < len(lines):
                ln = lines[i]
                m2 = LIST_RE.match(ln)
                if m2 and len(m2.group(1)) == 0 and (m2.group(2)[0].isdigit()) == ordered:
                    items.append([m2.group(3)])
                    i += 1
                elif ln.startswith(("  ", "\t")) and ln.strip() and items:
                    items[-1].append(ln[2:] if ln.startswith("  ") else ln[1:])
                    i += 1
                elif not ln.strip() and i + 1 < len(lines) and lines[i + 1].startswith(("  ", "\t")) and items:
                    items[-1].append("")
                    i += 1
                else:
                    break
            tag = "ol" if ordered else "ul"
            lis = []
            for it in items:
                body = markdown("\n".join(it))
                if body.count("<p>") == 1 and body.startswith("<p>"):
                    body = body[3:].replace("</p>", "", 1)
                lis.append(f"<li>{body}</li>")
            out.append(f"<{tag}>" + "".join(lis) + f"</{tag}>")
            continue
        para.append(line)
        i += 1
    flush()
    return "\n".join(out)


# --------------------------------------------------------------------------------------
# Content loading and validation
# --------------------------------------------------------------------------------------

def load_topics():
    data, _ = parse_front_matter((CONTENT / "topics.md").read_text("utf-8"), "content/topics.md")
    topics = {}
    for t in data.get("topics", []):
        topics[t["key"]] = t
    return topics


def parse_date(v, src, field):
    if v in (None, ""):
        return None
    try:
        return dt.date.fromisoformat(str(v))
    except ValueError:
        err(f"{src}: {field} is not an ISO date: {v!r}")
        return None


def load_entries(topics):
    entries = {}
    for tkey, tinfo in TYPES.items():
        folder = CONTENT / tinfo["dir"]
        for f in sorted(folder.glob("*.md")):
            src = f.relative_to(ROOT).as_posix()
            meta, body = parse_front_matter(f.read_text("utf-8"), src)
            if meta.get("draft"):
                continue
            meta.setdefault("type", tkey)
            if meta["type"] != tkey:
                err(f"{src}: type {meta['type']!r} does not match folder {tinfo['dir']}")
            meta.setdefault("slug", f.stem)
            for req in ("title", "slug", "summary"):
                if not meta.get(req):
                    err(f"{src}: missing required field {req!r}")
            if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", str(meta["slug"])):
                err(f"{src}: slug must be lowercase-hyphenated: {meta['slug']!r}")
            meta["published"] = parse_date(meta.get("published"), src, "published")
            meta["updated"] = parse_date(meta.get("updated"), src, "updated")
            for t in meta.get("topics") or []:
                if t not in topics:
                    err(f"{src}: unknown topic {t!r} (define it in content/topics.md)")
            status = meta.get("status")
            if status and tkey == "project" and status not in PROJECT_STATUSES:
                err(f"{src}: project status {status!r} not in {sorted(PROJECT_STATUSES)}")
            if status and tkey == "idea" and status not in IDEA_STATUSES:
                err(f"{src}: idea status {status!r} not in {sorted(IDEA_STATUSES)}")
            if tkey == "article" and not meta["published"]:
                err(f"{src}: articles need a published date")
            meta["id"] = f"{tinfo['dir']}/{meta['slug']}"
            meta["url"] = f"/{tinfo['dir']}/{meta['slug']}/"
            meta["src"] = src
            meta["body_html"] = markdown(body)
            words = len(re.sub(r"<[^>]+>", " ", meta["body_html"]).split())
            meta["minutes"] = max(1, math.ceil(words / 220))
            if meta["id"] in entries:
                err(f"{src}: duplicate id {meta['id']}")
            entries[meta["id"]] = meta
    # references
    for e in entries.values():
        rel = e.get("related") or []
        for r in rel:
            if r not in entries:
                err(f"{e['src']}: related item {r!r} does not exist (or is a draft)")
        for img_field in ("image",):
            p = e.get(img_field)
            if p and p.startswith("/") and not (ROOT / p.lstrip("/")).exists():
                err(f"{e['src']}: {img_field} file not found: {p}")
        for g in e.get("gallery") or []:
            p = g.get("src") if isinstance(g, dict) else None
            if not p or not g.get("alt"):
                err(f"{e['src']}: gallery items need src and alt")
            elif p.startswith("/") and not (ROOT / p.lstrip("/")).exists():
                err(f"{e['src']}: gallery file not found: {p}")
    return entries


# --------------------------------------------------------------------------------------
# Templates
# --------------------------------------------------------------------------------------

def fmt_date(d: dt.date | None, long=False) -> str:
    if not d:
        return ""
    # Day without zero padding; %-d / %#d are platform-specific, so build it by hand.
    return f"{d.day} " + d.strftime("%B %Y" if long else "%b %Y")


def time_tag(d, long=False):
    return f'<time datetime="{d.isoformat()}">{fmt_date(d, long)}</time>' if d else ""


NAV = [("Projects", "/projects/"), ("Articles", "/articles/"), ("Ideas", "/ideas/"), ("About", "/about/")]


def page(*, title, description, path, body, section=None, og_type="website", image=None,
         jsonld=None, lang="en", extra_head="", noindex=False):
    url = SITE["url"] + path
    full_title = title if path == "/" else f"{title} · {SITE['name']}"
    cur = ' aria-current="page"'
    nav = "".join(
        f'<li><a href="{href}"{cur if section == href else ""}>{label}</a></li>'
        for label, href in NAV
    )
    img = SITE["url"] + image if image and image.startswith("/") else image
    og_img = (f'<meta property="og:image" content="{esc(img)}">\n'
              '<meta name="twitter:card" content="summary_large_image">') if img else \
        '<meta name="twitter:card" content="summary">'
    ld = ""
    if jsonld:
        ld = '<script type="application/ld+json">' + json.dumps(jsonld, ensure_ascii=False, indent=1) + "</script>"
    robots = '<meta name="robots" content="noindex">\n' if noindex else ""
    year = dt.date.today().year
    return f"""<!DOCTYPE html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(full_title)}</title>
<meta name="description" content="{esc(description)}">
<meta name="author" content="{SITE['name']}">
{robots}<link rel="canonical" href="{url}">
<meta name="color-scheme" content="light dark">
<meta property="og:site_name" content="{SITE['name']}">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(description)}">
<meta property="og:url" content="{url}">
<meta property="og:type" content="{og_type}">
{og_img}
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="alternate" type="application/atom+xml" title="{SITE['name']} — Articles &amp; Ideas" href="/feed.xml">
<link rel="stylesheet" href="/assets/css/site.css">
{extra_head}{ld}
</head>
<body>
<a class="skip-link" href="#main">Skip to content</a>
<header class="site-header">
  <div class="wrap site-header__inner">
    <a class="brand" href="/" aria-label="{SITE['name']}, home">
      <span class="brand__mark" aria-hidden="true">SN</span>
      <span class="brand__name">{SITE['name']}</span>
    </a>
    <nav class="site-nav" aria-label="Main"><ul>{nav}</ul></nav>
  </div>
</header>
<main id="main">
{body}
</main>
<footer class="site-footer">
  <div class="wrap site-footer__inner">
    <div class="site-footer__id">
      <p class="site-footer__name">{SITE['name']}</p>
      <p class="muted">Projects, articles and ideas on building complex technical systems. Based in Berlin.</p>
    </div>
    <nav aria-label="Footer">
      <ul class="footer-links">
        <li><a href="mailto:{SITE['email']}">Contact</a></li>
        <li><a href="{SITE['linkedin']}" rel="me noopener">LinkedIn</a></li>
        <li><a href="{SITE['github']}" rel="me noopener">GitHub</a></li>
        <li><a href="/feed.xml">RSS</a></li>
        <li><a href="/impressum/" lang="de">Impressum</a></li>
        <li><a href="/datenschutz/" lang="de">Datenschutz</a></li>
      </ul>
    </nav>
    <p class="site-footer__legal muted">© {year} {SITE['name']} · No cookies, no analytics, no third-party content.</p>
  </div>
</footer>
</body>
</html>
"""


def type_label(e):
    return TYPES[e["type"]]["label"]


def topic_chips(e, topics, link=True):
    ts = e.get("topics") or []
    if not ts:
        return ""
    lis = []
    for t in ts:
        name = esc(topics[t]["short"])
        lis.append(f'<li><a class="chip" href="/topics/{t}/">{name}</a></li>' if link
                   else f'<li><span class="chip">{name}</span></li>')
    return '<ul class="chips" aria-label="Topics">' + "".join(lis) + "</ul>"


def status_badge(e):
    s = e.get("status")
    if not s:
        return ""
    cls = slugify(s)
    return f'<span class="status status--{cls}">{esc(s)}</span>'


def cover(e, topics, eager=False):
    """Card image, or a typographic cover derived from the first topic."""
    loading = "eager" if eager else "lazy"
    if e.get("image"):
        alt = esc(e.get("image_alt") or "")
        pos = f' style="object-position:{esc(e["image_position"])}"' if e.get("image_position") else ""
        return (f'<div class="card__media"><img src="{esc(e["image"])}" alt="{alt}" '
                f'loading="{loading}" decoding="async"{pos}></div>')
    t = (e.get("topics") or ["product"])[0]
    glyph = esc(topics[t].get("glyph", "◇"))
    return (f'<div class="card__media card__media--gen topic--{t}" aria-hidden="true">'
            f'<span class="gen__glyph">{glyph}</span><span class="gen__label">{esc(topics[t]["short"])}</span></div>')


def card(e, topics, *, media=True, eager=False, show_type=False):
    eyebrow = []
    if show_type:
        eyebrow.append(f'<span class="type type--{e["type"]}">{type_label(e)}</span>')
    if e["type"] == "project":
        ctx = " · ".join(x for x in (e.get("context"), e.get("period")) if x)
        if ctx:
            eyebrow.append(esc(ctx))
    else:
        if e.get("published"):
            eyebrow.append(time_tag(e["published"]))
    status = status_badge(e)
    play = ""
    if e.get("play"):
        play = f'<a class="card__play" href="{esc(e["play"])}">Play in browser ↗</a>'
    return f"""<article class="card{' card--media' if media else ''}">
  {cover(e, topics, eager) if media else ''}
  <div class="card__body">
    <p class="eyebrow">{'<span class="dot" aria-hidden="true">·</span>'.join(eyebrow)}</p>
    <h3 class="card__title"><a href="{e['url']}">{esc(e['title'])}</a></h3>
    <p class="card__summary">{esc(e['summary'])}</p>
    <div class="card__foot">{status}{play}</div>
  </div>
</article>"""


def row(e, topics, show_type=True):
    """Compact list row used for articles, ideas and mixed lists."""
    bits = []
    if show_type:
        bits.append(f'<span class="type type--{e["type"]}">{type_label(e)}</span>')
    if e.get("published"):
        bits.append(time_tag(e["published"]))
    if e["type"] == "article":
        bits.append(f'{e["minutes"]} min read')
    if e["type"] == "project" and e.get("period"):
        bits.append(esc(e["period"]))
    st = status_badge(e) if e["type"] != "article" else ""
    return f"""<li class="row">
  <p class="eyebrow">{'<span class="dot" aria-hidden="true">·</span>'.join(bits)}</p>
  <h3 class="row__title"><a href="{e['url']}">{esc(e['title'])}</a></h3>
  <p class="row__summary">{esc(e['summary'])}</p>
  {('<div class="row__foot">' + st + '</div>') if st else ''}
</li>"""


def related_items(e, entries):
    seen, out = set(), []
    for r in e.get("related") or []:
        if r in entries and r not in seen:
            seen.add(r)
            out.append(entries[r])
    # backlinks: entries that reference this one
    for other in entries.values():
        if e["id"] in (other.get("related") or []) and other["id"] not in seen and other["id"] != e["id"]:
            seen.add(other["id"])
            out.append(other)
    return out


def related_section(e, entries, topics):
    items = related_items(e, entries)
    if not items:
        return ""
    lis = "".join(row(x, topics) for x in items)
    return f"""<section class="related wrap" aria-labelledby="related">
  <h2 id="related" class="section-title">Related</h2>
  <ul class="rows rows--compact">{lis}</ul>
</section>"""


def person_ld():
    return {
        "@context": "https://schema.org",
        "@type": "Person",
        "name": SITE["name"],
        "url": SITE["url"] + "/",
        "email": "mailto:" + SITE["email"],
        "jobTitle": "Technical Product Manager",
        "address": {"@type": "PostalAddress", "addressLocality": "Berlin", "addressCountry": "DE"},
        "alumniOf": [
            {"@type": "CollegeOrUniversity", "name": "Metropolitan University Belgrade"},
        ],
        "knowsAbout": ["Technical product management", "Software architecture", "System architecture",
                       "Simulation", "Distributed sensing", "Data platforms", "Machine learning",
                       "Unreal Engine"],
        "sameAs": [SITE["linkedin"], SITE["github"]],
    }


def author_ld():
    return {"@type": "Person", "name": SITE["name"], "url": SITE["url"] + "/"}


# ---- detail pages -------------------------------------------------------------------

def facts_list(pairs):
    dl = "".join(f"<dt>{k}</dt><dd>{v}</dd>" for k, v in pairs if v)
    return f"<dl>{dl}</dl>"


def link_list(e):
    links = e.get("links") or []
    if not links:
        return ""
    lis = []
    for l in links:
        url = l.get("url", "")
        ext = url.startswith("http")
        rel = ' rel="noopener"' if ext else ""
        arrow = " ↗" if ext else " →"
        lis.append(f'<li><a href="{esc(url)}"{rel}>{esc(l.get("label", url))}{arrow}</a></li>')
    return '<ul class="link-list">' + "".join(lis) + "</ul>"


def gallery(e):
    g = e.get("gallery") or []
    if not g:
        return ""
    figs = []
    for it in g:
        cap = f"<figcaption>{esc(it['caption'])}</figcaption>" if it.get("caption") else ""
        figs.append(f'<figure><a href="{esc(it["src"])}"><img src="{esc(it["src"])}" alt="{esc(it["alt"])}" '
                    f'loading="lazy" decoding="async"></a>{cap}</figure>')
    return '<section class="gallery" aria-label="Screenshots">' + "".join(figs) + "</section>"


def render_project(e, entries, topics):
    chips = topic_chips(e, topics)
    stack = ", ".join(esc(s) for s in e.get("stack") or [])
    outcomes = ""
    if e.get("outcomes"):
        outcomes = '<ul class="plain">' + "".join(f"<li>{esc(o)}</li>" for o in e["outcomes"]) + "</ul>"
    facts = facts_list([
        ("My role", esc(e.get("role") or "")),
        ("Context", esc(e.get("context") or "")),
        ("Period", esc(e.get("period") or "")),
        ("Status", status_badge(e)),
        ("Stack", stack),
        ("Outcomes", outcomes),
        ("Topics", chips),
    ])
    hero = ""
    if e.get("image") and not e.get("hide_hero"):
        hero = (f'<figure class="entry-hero"><img src="{esc(e["image"])}" alt="{esc(e.get("image_alt") or "")}" '
                f'decoding="async"></figure>')
    play = ""
    if e.get("play"):
        play = f'<p class="actions"><a class="button" href="{esc(e["play"])}">Play it in your browser</a></p>'
    note = ""
    if e.get("confidential"):
        note = '<p class="note">Details are generalised to protect proprietary and customer information.</p>'
    eyebrow = " · ".join(x for x in (e.get("context"), e.get("period")) if x)
    body = f"""<article class="entry entry--project">
  <header class="entry-head wrap">
    <p class="eyebrow"><a href="/projects/">Projects</a>{('<span class="dot" aria-hidden="true">·</span>' + esc(eyebrow)) if eyebrow else ''}</p>
    <h1>{esc(e['title'])}</h1>
    <p class="lede">{esc(e['summary'])}</p>
    {play}
  </header>
  <div class="wrap">{hero}</div>
  <div class="entry-grid wrap">
    <aside class="facts" aria-label="Project facts">
      {facts}
      {link_list(e)}
    </aside>
    <div class="prose">
{e['body_html']}
{gallery(e)}
{note}
    </div>
  </div>
</article>
{related_section(e, entries, topics)}
<nav class="wrap entry-foot" aria-label="More projects"><a href="/projects/">← All projects</a></nav>"""
    ld = {"@context": "https://schema.org", "@type": "CreativeWork", "name": e["title"],
          "description": e["summary"], "url": SITE["url"] + e["url"], "creator": author_ld()}
    return page(title=e["title"], description=e.get("description") or e["summary"], path=e["url"],
                body=body, section="/projects/", image=e.get("image"), jsonld=ld)


def render_text_entry(e, entries, topics):
    """Articles and ideas share a reading layout."""
    is_article = e["type"] == "article"
    sec = "/articles/" if is_article else "/ideas/"
    meta = [SITE["name"]]
    if e.get("published"):
        meta.append(time_tag(e["published"], long=True))
    if e.get("updated") and e["updated"] != e.get("published"):
        meta.append("updated " + time_tag(e["updated"], long=True))
    if is_article:
        meta.append(f'{e["minutes"]} min read')
    status = ""
    if not is_article and e.get("status"):
        status = f'<p class="entry-status">Status: {status_badge(e)}</p>'
    sub = f'<p class="lede">{esc(e["subtitle"])}</p>' if e.get("subtitle") else \
        f'<p class="lede">{esc(e["summary"])}</p>'
    chips = topic_chips(e, topics)
    links = link_list(e)
    body = f"""<article class="entry entry--{e['type']}">
  <header class="entry-head entry-head--narrow wrap">
    <p class="eyebrow"><a href="{sec}">{TYPES[e['type']]['plural']}</a></p>
    <h1>{esc(e['title'])}</h1>
    {sub}
    <p class="meta">{'<span class="dot" aria-hidden="true">·</span>'.join(meta)}</p>
    {status}
  </header>
  <div class="wrap">
    <div class="prose prose--reading">
{e['body_html']}
{('<div class="entry-links">' + links + '</div>') if links else ''}
{('<div class="entry-topics">' + chips + '</div>') if chips else ''}
    </div>
  </div>
</article>
{related_section(e, entries, topics)}
<nav class="wrap entry-foot" aria-label="More"><a href="{sec}">← All {TYPES[e['type']]['plural'].lower()}</a></nav>"""
    ld = {"@context": "https://schema.org",
          "@type": "Article" if is_article else "CreativeWork",
          ("headline" if is_article else "name"): e["title"],
          "description": e["summary"], "url": SITE["url"] + e["url"], "author": author_ld()}
    if e.get("published"):
        ld["datePublished"] = e["published"].isoformat()
    if e.get("updated"):
        ld["dateModified"] = e["updated"].isoformat()
    extra = ""
    if is_article and e.get("published"):
        extra = f'<meta property="article:published_time" content="{e["published"].isoformat()}">\n'
    return page(title=e["title"], description=e.get("description") or e["summary"], path=e["url"], body=body,
                section=sec, og_type="article" if is_article else "website", image=e.get("image"),
                jsonld=ld, extra_head=extra)


# ---- index pages ----------------------------------------------------------------------

def by_type(entries, t):
    return [e for e in entries.values() if e["type"] == t]


def sort_projects(ps):
    return sorted(ps, key=lambda e: (e.get("order", 999), e["title"].lower()))


def sort_dated(es):
    return sorted(es, key=lambda e: (e.get("published") or dt.date.min, e["title"]), reverse=True)


def render_projects_index(entries, topics):
    ps = sort_projects(by_type(entries, "project"))
    groups = [
        ("Professional work", "Delivered in employment, as a founder or as a freelancer.",
         [p for p in ps if p.get("kind") == "professional"]),
        ("Open source & personal builds", "Repositories, prototypes and playable experiments.",
         [p for p in ps if p.get("kind") != "professional"]),
    ]
    sections = []
    for title, sub, items in groups:
        if not items:
            continue
        cards = "\n".join(card(p, topics) for p in items)
        sid = slugify(title)
        sections.append(f"""<section class="wrap section" aria-labelledby="{sid}">
  <div class="section-head"><h2 id="{sid}" class="section-title">{title}</h2><p class="muted">{sub}</p></div>
  <div class="grid grid--cards">{cards}</div>
</section>""")
    topic_nav = "".join(
        f'<li><a class="chip" href="/topics/{k}/">{esc(t["short"])}</a></li>'
        for k, t in topics.items() if any(k in (p.get("topics") or []) for p in ps))
    body = f"""<header class="page-head wrap">
  <p class="eyebrow">Projects</p>
  <h1>What I have built and delivered</h1>
  <p class="lede">Production systems, commercial products, prototypes and experiments. Each page states my actual role, the constraints, the stack and what came out of it, including the limits.</p>
  <ul class="chips chips--nav" aria-label="Browse by topic">{topic_nav}</ul>
</header>
{''.join(sections)}"""
    return page(title="Projects", path="/projects/", section="/projects/", body=body,
                description="Projects by Slobodan Ninkov: simulation platforms, distributed sensing, data platforms, "
                            "AI prototypes and real-time 3D, with role, stack and outcomes for each.")


def render_articles_index(entries, topics):
    arts = sort_dated(by_type(entries, "article"))
    rows = "\n".join(row(a, topics, show_type=False) for a in arts)
    body = f"""<header class="page-head page-head--narrow wrap">
  <p class="eyebrow">Articles</p>
  <h1>What I understand, and how I decide</h1>
  <p class="lede">Case studies, retrospectives, checklists and lab notes written from practice. Subscribe via <a href="/feed.xml">RSS</a>.</p>
</header>
<div class="wrap wrap--narrow"><ol class="rows">{rows}</ol></div>"""
    return page(title="Articles", path="/articles/", section="/articles/", body=body,
                description="Articles by Slobodan Ninkov on simulation-first validation, system architecture, "
                            "data handling, field engineering and product development, written from practice.")


def render_ideas_index(entries, topics):
    ideas = sort_dated(by_type(entries, "idea"))
    if ideas:
        rows = "\n".join(row(i, topics, show_type=False) for i in ideas)
        listing = f'<ol class="rows rows--ideas">{rows}</ol>'
    else:
        listing = '<p class="empty">No ideas published yet.</p>'
    body = f"""<header class="page-head page-head--narrow wrap">
  <p class="eyebrow">Ideas</p>
  <h1>Open questions and hypotheses</h1>
  <p class="lede">A public notebook: concepts worth exploring, product hypotheses and research questions. These are not delivered capabilities. Each one says what state it is in and, where possible, what would prove it wrong.</p>
</header>
<div class="wrap wrap--narrow">
  <p class="legend"><span class="status status--open">Open</span> not yet tested <span class="status status--exploring">Exploring</span> being worked on <span class="status status--evolved-into-project">Evolved into project</span> led to a build</p>
  {listing}
</div>"""
    return page(title="Ideas", path="/ideas/", section="/ideas/", body=body,
                description="Ideas by Slobodan Ninkov: product hypotheses, research questions and unfinished "
                            "thinking on simulation, cognitive systems, AI and product development.")


def render_topic(key, t, entries, topics):
    items = [e for e in entries.values() if key in (e.get("topics") or [])]
    blocks = []
    for typ in ("project", "article", "idea"):
        xs = [e for e in items if e["type"] == typ]
        if not xs:
            continue
        xs = sort_projects(xs) if typ == "project" else sort_dated(xs)
        if typ == "project":
            inner = '<div class="grid grid--cards">' + "\n".join(card(x, topics) for x in xs) + "</div>"
        else:
            inner = '<ol class="rows rows--compact">' + "".join(row(x, topics, show_type=False) for x in xs) + "</ol>"
        blocks.append(f"""<section class="wrap section" aria-labelledby="t-{typ}">
  <h2 id="t-{typ}" class="section-title">{TYPES[typ]['plural']}</h2>
  {inner}
</section>""")
    body = f"""<header class="page-head wrap">
  <p class="eyebrow"><a href="/">Areas of work</a></p>
  <h1>{esc(t['name'])}</h1>
  <p class="lede">{esc(t['need'])}</p>
</header>
{''.join(blocks) or '<p class="wrap empty">Nothing published under this topic yet.</p>'}"""
    return page(title=t["name"], path=f"/topics/{key}/", body=body,
                description=f"{t['name']}: projects, articles and ideas by Slobodan Ninkov. {t['need']}")


def render_home(entries, topics):
    ps = sort_projects(by_type(entries, "project"))
    featured = [p for p in ps if p.get("featured")][:6]
    playable = [p for p in ps if p.get("play")]
    arts = sort_dated(by_type(entries, "article"))
    ideas = sort_dated(by_type(entries, "idea"))

    # Areas of work: topics flagged as areas, each with its strongest evidence.
    areas = []
    for key, t in topics.items():
        if not t.get("area"):
            continue
        items = [e for e in entries.values() if key in (e.get("topics") or [])]
        if not items:
            continue
        pref = {"project": 0, "article": 1, "idea": 2}
        explicit = [entries[i] for i in (t.get("evidence") or []) if i in entries]
        rest = sorted((e for e in items if e not in explicit),
                      key=lambda e: (pref[e["type"]], not e.get("featured"), e.get("order", 999)))
        ev = (explicit + rest)[:3]
        lis = "".join(
            f'<li><span class="type type--{e["type"]}">{type_label(e)}</span> <a href="{e["url"]}">{esc(e.get("short_title") or e["title"])}</a></li>'
            for e in ev)
        areas.append(f"""<article class="area topic--{key}">
  <div class="area__head"><span class="area__glyph" aria-hidden="true">{esc(t.get('glyph', ''))}</span><h3>{esc(t['name'])}</h3></div>
  <p class="area__need">{esc(t['need'])}</p>
  <ul class="area__evidence">{lis}</ul>
  <a class="area__more" href="/topics/{key}/">All {len(items)} items <span aria-hidden="true">→</span></a>
</article>""")

    feat_cards = "\n".join(card(p, topics, eager=i < 2) for i, p in enumerate(featured))
    play_cards = "\n".join(f"""<a class="play-tile" href="{esc(p['play'])}">
  <img src="{esc(p['image'])}" alt="" loading="lazy" decoding="async">
  <span class="play-tile__body"><span class="play-tile__title">{esc(p.get('short_title') or p['title'])}</span>
  <span class="play-tile__sub">{esc(p.get('play_blurb') or '')}</span></span>
  <span class="play-tile__cta" aria-hidden="true">Play ↗</span>
</a>""" for p in playable if p.get("image"))

    dated = sort_dated([e for e in entries.values() if e.get("published")])[:5]
    latest = "".join(row(e, topics) for e in dated)

    counts = {k: len(by_type(entries, k)) for k in TYPES}
    entry_points = f"""
<a class="door door--project" href="/projects/"><span class="door__count">{counts['project']}</span><span class="door__title">Projects</span><span class="door__q">What has he actually built or delivered?</span></a>
<a class="door door--article" href="/articles/"><span class="door__count">{counts['article']}</span><span class="door__title">Articles</span><span class="door__q">What does he understand, and how does he make decisions?</span></a>
<a class="door door--idea" href="/ideas/"><span class="door__count">{counts['idea']}</span><span class="door__title">Ideas</span><span class="door__q">How does he think about new or unresolved problems?</span></a>"""

    proof = [
        ("€2M+", "distributed sensing platform taken from prototype to multi-territory deployment", "/projects/distributed-sensing-platform/"),
        ("1M+", "daily events in a regulated transaction &amp; data platform", "/projects/lottery-transaction-platform/"),
        ("$200K", "revenue from a simulation platform turned into a product", "/projects/simulation-validation-platform/"),
        ("2", "patents on locating wireless terminals", "/projects/wireless-geolocation-patents/"),
    ]
    proof_html = "".join(
        f'<li><a href="{u}"><span class="proof__v">{v}</span><span class="proof__l">{l}</span></a></li>'
        for v, l, u in proof)

    body = f"""<section class="hero">
  <div class="wrap hero__inner">
    <div class="hero__text">
      <p class="eyebrow hero__eyebrow">Technical product · Systems · Simulation · Data · AI</p>
      <h1 class="hero__name">Slobodan Ninkov</h1>
      <p class="hero__lede">I lead complex technical products from problem definition through system design and delivery.</p>
      <p class="hero__sub">25 years across software engineering, architecture and product leadership: regulated transaction platforms, distributed sensing, simulation-first validation, AI prototypes and real-time 3D. Explore the projects, articles and ideas below to see what I can build, how I think and where I can contribute.</p>
      <div class="actions">
        <a class="button" href="/projects/">See the work</a>
        <a class="button button--ghost" href="mailto:{SITE['email']}">Get in touch</a>
        <a class="button button--ghost" href="/about/">Background</a>
      </div>
    </div>
    <figure class="hero__art"><img src="/assets/img/portrait.jpg" alt="Portrait of Slobodan Ninkov" width="400" height="400" decoding="async"></figure>
  </div>
  <div class="wrap"><ul class="proof" aria-label="Selected outcomes">{proof_html}</ul></div>
</section>

<section class="wrap section" aria-labelledby="areas">
  <div class="section-head"><h2 id="areas" class="section-title">What I work on</h2><p class="muted">Problems I can help with, each linked to the evidence. Projects show delivery; ideas are labelled as exploration.</p></div>
  <div class="grid grid--areas">{''.join(areas)}</div>
</section>

<section class="wrap section" aria-labelledby="featured">
  <div class="section-head"><h2 id="featured" class="section-title">Selected work</h2><a class="more" href="/projects/">All {counts['project']} projects →</a></div>
  <div class="grid grid--cards">{feat_cards}</div>
</section>

<section class="section section--band" aria-labelledby="play">
  <div class="wrap">
    <div class="section-head"><h2 id="play" class="section-title">Try it in your browser</h2><p class="muted">Small experiments that run right here. No install, no tracking.</p></div>
    <div class="grid grid--play">{play_cards}</div>
  </div>
</section>

<section class="wrap section" aria-labelledby="explore">
  <h2 id="explore" class="section-title">Explore by type</h2>
  <div class="grid grid--doors">{entry_points}</div>
</section>

<section class="wrap section" aria-labelledby="latest">
  <div class="section-head"><h2 id="latest" class="section-title">Latest writing</h2><a class="more" href="/feed.xml">RSS</a></div>
  <ol class="rows rows--compact">{latest}</ol>
</section>

<section class="wrap section">
  <div class="callout">
    <div>
      <h2>Working on something similar?</h2>
      <p>If one of these problems looks like yours (simulation-based validation, distributed data systems, or turning a complex technical idea into a product), I am happy to compare notes.</p>
    </div>
    <div class="actions">
      <a class="button" href="mailto:{SITE['email']}">Email me</a>
      <a class="button button--ghost" href="{SITE['linkedin']}" rel="me noopener">LinkedIn</a>
      <a class="button button--ghost" href="{SITE['github']}" rel="me noopener">GitHub</a>
    </div>
  </div>
</section>"""
    return page(title=SITE["home_title"], description=SITE["home_description"], path="/", body=body,
                og_type="profile", jsonld=person_ld(), image="/assets/img/og-default.png")


def render_static_page(path_md, entries, topics):
    """content/pages/*.html: front matter + raw HTML body wrapped in the site chrome."""
    meta, body = parse_front_matter(path_md.read_text("utf-8"), path_md.relative_to(ROOT).as_posix())
    url = meta["url"]
    ld = person_ld() if meta.get("person") else None
    return url, page(title=meta["title"], description=meta["description"], path=url, body=body,
                     section=meta.get("section"), lang=meta.get("lang", "en"), jsonld=ld,
                     og_type=meta.get("og_type", "website"), noindex=bool(meta.get("noindex")))


def redirect_page(target):
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Moved · {SITE['name']}</title>
<meta name="robots" content="noindex">
<link rel="canonical" href="{SITE['url']}{target}">
<meta http-equiv="refresh" content="0; url={target}">
</head>
<body>
<p>This page has moved to <a href="{target}">{SITE['url']}{target}</a>.</p>
<p><a href="/impressum/" lang="de">Impressum</a> · <a href="/datenschutz/" lang="de">Datenschutz</a></p>
</body>
</html>
"""


def render_404():
    body = """<section class="wrap page-head page-head--narrow">
  <p class="eyebrow">404</p>
  <h1>This page doesn’t exist.</h1>
  <p class="lede">It may have moved. Try the <a href="/">home page</a>, <a href="/projects/">projects</a>, <a href="/articles/">articles</a> or <a href="/ideas/">ideas</a>.</p>
</section>"""
    return page(title="Page not found", description="This page does not exist.", path="/404.html", body=body,
                noindex=True)


def feed(entries):
    items = sort_dated([e for e in entries.values() if e["type"] in ("article", "idea") and e.get("published")])
    updated = max((e.get("updated") or e["published"]) for e in items) if items else dt.date.today()
    parts = [f"""<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>{SITE['name']} — Articles &amp; Ideas</title>
  <link href="{SITE['url']}/feed.xml" rel="self"/>
  <link href="{SITE['url']}/"/>
  <id>{SITE['url']}/</id>
  <updated>{updated.isoformat()}T00:00:00Z</updated>
  <author><name>{SITE['name']}</name></author>"""]
    for e in items:
        u = (e.get("updated") or e["published"]).isoformat()
        parts.append(f"""  <entry>
    <title>{esc(e['title'])}</title>
    <link href="{SITE['url']}{e['url']}"/>
    <id>{SITE['url']}{e['url']}</id>
    <published>{e['published'].isoformat()}T00:00:00Z</published>
    <updated>{u}T00:00:00Z</updated>
    <category term="{TYPES[e['type']]['label']}"/>
    <summary>{esc(e['summary'])}</summary>
  </entry>""")
    parts.append("</feed>\n")
    return "\n".join(parts)


def sitemap(urls):
    rows = []
    for u, lastmod in sorted(urls.items()):
        lm = f"<lastmod>{lastmod.isoformat()}</lastmod>" if lastmod else ""
        rows.append(f"  <url><loc>{SITE['url']}{u}</loc>{lm}</url>")
    return ('<?xml version="1.0" encoding="UTF-8"?>\n'
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "\n".join(rows) + "\n</urlset>\n")


# --------------------------------------------------------------------------------------
# Link check over generated HTML (internal links only)
# --------------------------------------------------------------------------------------

def check_links(outputs: dict[str, str]):
    known = set()
    for rel in outputs:
        known.add("/" + rel)
        if rel.endswith("index.html"):
            known.add("/" + rel[: -len("index.html")])
    for rel, text in outputs.items():
        if not rel.endswith(".html"):
            continue
        for m in re.finditer(r'(?:href|src)="(/[^"#?]*)', text):
            target = m.group(1)
            if target in known:
                continue
            if (ROOT / target.lstrip("/")).exists():
                continue
            err(f"broken internal link in {rel}: {target}")


# --------------------------------------------------------------------------------------

def main():
    check_only = "--check" in sys.argv
    topics = load_topics()
    entries = load_entries(topics)

    outputs: dict[str, str] = {}
    lastmods: dict[str, dt.date | None] = {}

    def emit(url: str, text: str, lastmod=None, index=True):
        rel = url.lstrip("/")
        if rel == "" or rel.endswith("/"):
            rel += "index.html"
        outputs[rel] = text
        if index:
            lastmods[url] = lastmod

    emit("/", render_home(entries, topics))
    emit("/projects/", render_projects_index(entries, topics))
    emit("/articles/", render_articles_index(entries, topics))
    emit("/ideas/", render_ideas_index(entries, topics))
    for e in entries.values():
        html_ = render_project(e, entries, topics) if e["type"] == "project" else render_text_entry(e, entries, topics)
        emit(e["url"], html_, e.get("updated") or e.get("published"))
    for key, t in topics.items():
        if any(key in (e.get("topics") or []) for e in entries.values()):
            emit(f"/topics/{key}/", render_topic(key, t, entries, topics))
    for p in sorted((CONTENT / "pages").glob("*.html")):
        url, text = render_static_page(p, entries, topics)
        emit(url, text, index=True)
    outputs["404.html"] = render_404()

    # redirects: "old-path new-path" per line
    for line in (CONTENT / "redirects.txt").read_text("utf-8").splitlines():
        line = line.split("#", 1)[0].strip()
        if not line:
            continue
        old, new = line.split()
        rel = old.lstrip("/")
        if rel.endswith("/") or rel == "":
            rel += "index.html"
        if rel in outputs:
            err(f"redirect {old} collides with a generated page")
        outputs[rel] = redirect_page(new)

    outputs["feed.xml"] = feed(entries)
    outputs["sitemap.xml"] = sitemap(lastmods)

    check_links(outputs)
    # every HTML page must carry the legal links
    for rel, text in outputs.items():
        if rel.endswith(".html") and ('href="/impressum/"' not in text or 'href="/datenschutz/"' not in text):
            err(f"{rel}: missing Impressum/Datenschutz link")

    if errors:
        print("Build failed:\n  " + "\n  ".join(errors), file=sys.stderr)
        sys.exit(1)

    counts = {k: len(by_type(entries, k)) for k in TYPES}
    if check_only:
        print(f"Content OK: {counts}, {len(outputs)} files would be written.")
        return

    previous = set(MANIFEST.read_text().split()) if MANIFEST.exists() else set()
    for rel, text in outputs.items():
        p = ROOT / rel
        p.parent.mkdir(parents=True, exist_ok=True)
        if not p.exists() or p.read_text("utf-8") != text:
            p.write_text(text, "utf-8", newline="\n")
    stale = previous - set(outputs)
    for rel in sorted(stale):
        p = ROOT / rel
        if p.exists():
            p.unlink()
            try:
                p.parent.rmdir()
            except OSError:
                pass
    MANIFEST.write_text("\n".join(sorted(outputs)) + "\n", newline="\n")
    print(f"Built {len(outputs)} files ({counts['project']} projects, {counts['article']} articles, "
          f"{counts['idea']} ideas); removed {len(stale)} stale files.")


if __name__ == "__main__":
    main()
