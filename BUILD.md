# BUILD.md: how this site is built and maintained

## Structure

```
content/
  projects/<slug>.md     → /projects/<slug>/
  articles/<slug>.md     → /articles/<slug>/
  ideas/<slug>.md        → /ideas/<slug>/
  topics.md              shared topics; `area: true` topics appear on the home page ("What I work on")
  pages/*.html           About, Impressum, Datenschutz (front matter + raw HTML body, text kept verbatim)
  redirects.txt          old-path new-path → generates meta-refresh stubs
tools/build.py           generator + validator (stdlib only)
assets/css/site.css      the only stylesheet (tokens at the top, light + dark via prefers-color-scheme)
assets/img/…             images (WebP/PNG, ≤1600px wide)
play/proxima-horizon/    playable game (static copy, not generated)
play/orbit-visualizer/   playable demo; three.js r128 + textures vendored in vendor/
mostlyharmless.html      playable game (existing bundle in assets/js/)
```

Generated (do not edit by hand): `index.html`, `projects/`, `articles/`, `ideas/`, `topics/`, `about/`, `impressum/`, `datenschutz/`, `404.html`, redirect stubs, `feed.xml`, `sitemap.xml`. The list of generated files is kept in `tools/.generated`; files that stop being generated (e.g. an entry switched to `draft: true`) are deleted on the next build.

## Front matter

```yaml
---
title: "Required"
summary: "Required. One or two sentences; used for cards, meta description and feed."
slug: optional-defaults-to-filename        # never change once published; add a redirect instead
published: 2025-12-23                      # required for articles; optional for ideas; never invent
updated: 2026-01-10                        # only when substantively changed
topics: [simulation, product]              # keys from content/topics.md
status: Prototype                          # projects: Experiment, In development, Prototype, Completed,
                                           #   Released, Archived, In production, Playable
                                           # ideas: Open, Exploring, Validated, Rejected, Evolved into project
related: [articles/simulation-validation]  # type-dir/slug; backlinks are added automatically
draft: true                                # excluded from every page, index, feed and sitemap
# projects only
kind: professional | personal              # groups the projects index
order: 10                                  # curated order (lower first)
featured: true                             # home page "Selected work" (max 6)
context: Confidential employer
period: 2019 – present
role: "What I actually did (distinguish leadership from implementation)"
stack: [Unity, C#]
outcomes: ["Verified outcome"]
image: /assets/img/…  ;  image_alt: "…"
gallery: [{src, alt, caption}]             # written as a YAML block list
links: [{label, url}]                      # written as a YAML block list
play: /play/…/  ;  play_blurb: "…"         # adds a Play button and the home page "Try it" tile
confidential: true                         # adds the "details generalised" note
---
Markdown body: ## headings, lists, **bold**, *italic*, `code`, ``` fences, tables, > quotes,
![alt](src "caption") on its own line becomes a figure. Block HTML passes through.
```

Draft flags do not protect private material in a public repository: keep confidential content out of the repo entirely.

## Add an entry

1. Create `content/projects/<slug>.md` (or `articles/`, `ideas/`) with the front matter above.
2. `python3 tools/build.py`. The build fails on missing required fields, unknown topics or statuses,
   broken `related` references, missing images, broken internal links or pages without legal links.
3. Preview with `python3 -m http.server 8000`, then commit and push. Indexes, home page, topic pages,
   feed and sitemap update automatically.

## Privacy rules

No third-party requests. Videos are linked, not embedded. If that changes (embeds, web fonts, analytics,
forms), update `content/pages/datenschutz.html` in the same commit. The Proxima Horizon game stores its
save in the visitor's browser (localStorage); nothing is transmitted.

## Deployment

GitHub Pages → Deploy from branch `master`, folder `/`. `.nojekyll` and `CNAME` must stay.
