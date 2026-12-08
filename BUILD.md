# BUILD.md: how this site is built and maintained

Personal site of Slobodan Ninkov, served at **https://ninkovslobodan.com** from GitHub Pages.

It is a plain static website: hand-editable HTML files and **one** CSS file. There is no Jekyll, no
build step, no framework, no package manager, no web fonts, no CDN, no analytics and no tracking.
What is in the repository is exactly what is served.

---

## 1. Requirements and how they are met

| Requirement | How |
|---|---|
| Pure static HTML and CSS, minimal JS | Every page is a `.html` file. The site itself uses **zero** JavaScript. The only JS is the self-contained game bundle behind `/mostlyharmless.html`. |
| No external fonts, CDNs, analytics or tracking | System font stacks only (`--font-sans`, `--font-mono` in `site.css`). Every `src`/`href` for a resource is root-relative. Outbound links (LinkedIn, GitHub) load nothing until clicked. |
| Responsive, fast | Fluid type with `clamp()`, CSS grid with `auto-fill`, one 16 KB stylesheet, lazy-loaded images. A typical page is about 15 KB of HTML. |
| Preserve existing article URLs | All four existing article URLs are unchanged (see §5). Retired section URLs redirect. |
| Impressum and Datenschutz in every footer | The footer on every page links to `/impressum/` and `/datenschutz/`. The full-screen game page has a fixed link bar with both. |
| SEO metadata, sitemap.xml, robots.txt | Per-page `<title>`, description, canonical, Open Graph and schema.org JSON-LD (Person, Article, CreativeWork). Hand-maintained `sitemap.xml`, `robots.txt` and Atom `feed.xml`. |
| Separate content from presentation | HTML holds semantic content only (no inline styles). All presentation lives in `assets/css/site.css`, driven by design tokens. |

## 2. Information architecture: four pillars

| Section | URL | Purpose |
|---|---|---|
| About | `/about/` | Professional positioning, the five roles, experience timeline, skills, education, patents, languages. Prints as a clean one-column CV (print stylesheet). |
| Projects | `/projects/` | Production systems, prototypes and GitHub repositories. Index by discipline, then cards. Each project page has a facts panel: role, context, status, disciplines, stack, outcomes, links. |
| Research | `/research/` | Cognitive systems · Physical AI & simulation · RF & signal intelligence. |
| Articles | `/articles/` | Technical expertise and product thinking. Newest first, with topic and reading time. |

The **five disciplines** tag every project and give recruiters a quick view of breadth:

| Key (CSS class suffix) | Name |
|---|---|
| `product` | Product Management |
| `architecture` | Software Architecture |
| `systems` | System Architecture |
| `engineering` | Software Engineering |
| `realtime3d` | Unreal Engine & Real-time 3D |

## 3. File structure

```
/
├── index.html                    Home: hero, metrics, disciplines, featured projects, recent articles, contact
├── about/index.html
├── projects/index.html           Index by discipline + all project cards
├── projects/<slug>/index.html    One page per project
├── research/index.html           Grouped by research area
├── research/<slug>/index.html
├── articles/index.html
├── articles/<slug>/index.html
├── impressum/index.html          German legal notice (lang="de")
├── datenschutz/index.html        German privacy policy (lang="de")
├── labs/index.html               Redirect → /research/ (retired section)
├── ideas/index.html              Redirect → /articles/ (retired section)
├── 404.html                      GitHub Pages serves this for unknown URLs
├── mostlyharmless.html           Three.js game (self-contained bundle in assets/js/)
├── sitemap.xml  robots.txt  feed.xml
├── CNAME                         ninkovslobodan.com
├── .nojekyll                     Tells GitHub Pages to serve files as-is (no Jekyll)
└── assets/
    ├── css/site.css              The only stylesheet
    ├── favicon.svg
    ├── js/index-*.js             Game bundle only
    └── img/                      Images, one folder per topic
```

URLs end in `/` and map to `<folder>/index.html`. Always link root-relative (`/projects/`), never
relative (`../`), so links work from any depth, including the 404 page.

## 4. Page anatomy

Every page has the same skeleton. Copy it from an existing page of the same kind.

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <!-- charset, viewport -->
  <title>Page title · Slobodan Ninkov</title>
  <meta name="description" content="One or two sentences, 150–160 characters.">
  <link rel="canonical" href="https://ninkovslobodan.com/section/slug/">
  <!-- og:title, og:description, og:url, og:type, twitter:card -->
  <!-- favicon, feed, stylesheet -->
  <!-- optional JSON-LD -->
</head>
<body>
  <a class="skip-link" href="#main">…</a>
  <header class="site-header">…navigation…</header>
  <main id="main"> …content… </main>
  <footer class="site-footer">…Email, LinkedIn, GitHub, RSS, Impressum, Datenschutz…</footer>
</body>
</html>
```

In the header, the current section's nav link carries `aria-current="page"`; CSS highlights it.

### Reusable components (all styled in `site.css`)

| Component | Markup |
|---|---|
| Card (project / research / pillar) | `<article class="card">` with `.eyebrow`, `h3.card__title > a`, `.card__summary`, optional `ul.chips`. The whole card is clickable. |
| Discipline chip | `<li class="chip chip--architecture">Software Architecture</li>` |
| Facts panel | `<aside class="facts"><dl>…</dl><ul class="link-list">…</ul></aside>` inside `.entry-grid` |
| Long-form text | `<div class="prose">`: headings, lists, figures, code and tables are styled automatically |
| Metrics | `.metrics > .metric > .metric__value + .metric__label` |
| Timeline | `ol.timeline > li` (About → Experience) |
| Article list | `ol.article-list > li.article-list__item` |
| Buttons | `a.button`, `a.button.button--ghost` inside `.actions` |
| Note / disclaimer | `p.note` |

## 5. URL preservation

| URL | Status |
|---|---|
| `/articles/simulation-validation/` | kept |
| `/articles/evolution-of-itsystem/` | kept |
| `/articles/few-lessons-from-failed-startup/` | kept |
| `/articles/iot-fieldtesting/` | kept |
| `/articles/`, `/impressum/`, `/datenschutz/`, `/mostlyharmless.html`, `/feed.xml`, `/404.html` | kept |
| `/labs/` | redirect (meta refresh + canonical) → `/research/` |
| `/ideas/` | redirect → `/articles/` |
| `/example.html` | removed (was a theme demo page) |

**Rule:** never rename a published slug. If a page has to move, leave a redirect file at the old path:
copy `labs/index.html` and change the two target URLs in it.

## 6. How to add content

### Add a project
1. Copy `projects/knowledgeforge/` to `projects/<new-slug>/` (lowercase, hyphenated, permanent).
2. In the copy, update: `<title>`, meta description, canonical, `og:*`, the JSON-LD block, eyebrow,
   `h1`, lede, the facts panel (role, context, status, discipline chips, stack, outcomes, links) and
   the `.prose` body. A good structure is **Problem → What I built → Decisions → Result**.
3. Images go in `assets/img/projects/` (≤ 1600 px wide, compressed). Always add `alt`, `loading="lazy"`.
4. Add a card to `projects/index.html` → *All projects*, and the link to the matching rows of the
   *Index by discipline* table.
5. If it is featured, add the card to *Selected projects* on `index.html` too (keep about 5).
6. Update the counts in "See N projects →" in the home page discipline blocks.
7. Add `<url>` to `sitemap.xml`.

### Add a research entry
Same as a project, copying `research/rf-anomaly-detection/`; add the card under the right area in
`research/index.html` and add it to `sitemap.xml`. New research area: add a new `<section class="area">`.

### Add an article
1. Copy `articles/ai-supported-product-management/` to `articles/<slug>/`.
2. Update head metadata, including `article:published_time` and the `Article` JSON-LD (`datePublished`).
3. Update the eyebrow topic, `h1`, date (`<time datetime="YYYY-MM-DD">`) and reading time
   (words ÷ 220, rounded up).
4. Add the item to the top of `articles/index.html`; replace the oldest of the three on `index.html`.
5. Add an `<entry>` to `feed.xml` and update its top-level `<updated>`; add `<url>` to `sitemap.xml`.

### Change navigation, footer or something on every page
The header and footer are repeated in every HTML file, so a change has to go into all of them. Use a
search-and-replace across `**/*.html`, for example in VS Code, or:

```bash
grep -rl --include='*.html' 'OLD TEXT' . | xargs sed -i 's|OLD TEXT|NEW TEXT|g'
```

Check the result with `git diff` before committing.

## 7. Design system

All decisions are tokens at the top of `assets/css/site.css`:

- **Colour:** neutral ink on warm off-white, one teal accent, plus one hue per discipline.
  A full dark theme follows `prefers-color-scheme`; no toggle and no JS needed.
- **Type:** system UI sans for text, system monospace for eyebrows and labels. Fluid scale
  `--step--1 … --step-4`. Prose measure `42rem`.
- **Layout:** `--wrap: 72rem` container; grids use `auto-fill` / `minmax`, so there are almost no breakpoints.
  Detail pages are two-column (sticky facts + prose) from 60 rem up.
- **Accessibility:** skip link, landmarks, `aria-current`, visible `:focus-visible`, colour contrast
  ≥ 4.5:1 in both themes, `prefers-reduced-motion` respected, `lang="de"` on German pages.
- **Print:** header, footer and buttons are hidden; `/about/` prints as a CV.

## 8. Local preview

Root-relative links need a web server; opening a file directly from disk won't resolve them.

```bash
cd SNik2013.github.io
python3 -m http.server 8000
# open http://localhost:8000
```

## 9. Deployment

GitHub Pages → *Settings → Pages* → **Deploy from a branch**, branch `master`, folder `/ (root)`.
`.nojekyll` makes Pages publish the files untouched; `CNAME` keeps the custom domain. Every push
to `master` is live in about a minute. There is no CI to maintain.

## 10. Pre-publish checklist

- [ ] New page has unique `<title>`, description, canonical, `og:*`
- [ ] Linked from its index page (and the home page if featured)
- [ ] Listed in `sitemap.xml` (and `feed.xml` for articles)
- [ ] Footer contains Impressum and Datenschutz
- [ ] No `http(s)://` in any `src=` or stylesheet `href=` (nothing loaded from third parties)
- [ ] Images have `alt`, are compressed and `loading="lazy"`
- [ ] Every internal link resolves (`python3 -m http.server`, then click through)
- [ ] Numbers and claims are ones you can defend in an interview
- [ ] Nothing confidential: generalise customer and proprietary details and add `p.note`

Quick checks:

```bash
grep -rnE '<(script|img|iframe|video|audio|source)[^>]* src="(https?:)?//|rel="stylesheet"[^>]*href="(https?:)?//' --include='*.html' .  # third-party resources: should print nothing
grep -rL 'href="/impressum/"' --include='*.html' .                      # pages missing the legal footer (only redirect stubs may appear)
```

## 11. Datenschutz consistency

The privacy policy states: no cookies, no analytics, no third-party content, hosting by GitHub
Pages, contact by email. **If any of that changes** (embedded video, web font, analytics, contact
form, comments), update `/datenschutz/` in the same commit.
