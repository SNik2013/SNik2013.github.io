# BUILD.md: ninkovslobodan.com, version 2

This file is the specification for rebuilding **https://ninkovslobodan.com** so that it attracts
the work I want more of, and for keeping it that way. It is written for whoever does the work:
me, or an AI coding agent working in this repository.

> **This file is public.** The repository is public on GitHub, and GitHub Pages also serves every
> file in it (`/BUILD.md` included). Keep private notes, salary expectations and anything about
> current or past employers that is not already public out of this repository.

**How to use it**

1. Read the whole file before changing anything.
2. Work in the phases of §12, one phase per branch or pull request.
3. Never invent facts. Use only what is already on the site, or what the owner supplies. Mark every gap
   with `<!-- TODO(owner): … -->` in the HTML and list all TODOs in the pull-request description.
4. Before merging a phase, run every check in §13.

---

## 1. Purpose

The site has one job: **make the right people want to work with me, on the right problems.**

The right problems are the ones I enjoy and do best:

- **Designing the most useful, best-value system for the people who will use it**: weighing
  cost, risk and benefit, and choosing what to build.
- **Using algorithms and simulation for product advantage**: the work that has created the most value
  in every product I have led.
- **Systems where people and AI share decisions**: where the AI decides, where it asks, and how a
  person stays in control.
- **Working directly with the people who make product and investment decisions** and owning the
  outcome, stated in money, time or risk.

Version 1 showed breadth (25 years, five disciplines, 17 projects). Version 2 shows **focus and proof**:
one positioning statement, three pillars, four deep case studies and a steady stream of writing.

### Success criteria

| # | Criterion | How it is checked |
|---|---|---|
| S1 | In 10 seconds, a hiring manager can say what I do, what I am best at and how to reach me. | Show the home page's first screen to someone who doesn't know me, then ask them. |
| S2 | Every claim on the home page links to evidence. | Each metric and pillar links to a case study. |
| S3 | Four featured case studies, each 800–1,500 words, with a figure and a result in money, time or risk. | §13 checks. |
| S4 | The site looks alive: a new article or a `/now/` update at least monthly. | Date on `/now/` is under 45 days old. |
| S5 | Sharing any page on LinkedIn shows a proper preview card. | LinkedIn Post Inspector. |
| S6 | `/about/` prints as a CV of 3 pages or fewer, with name and contact details on page 1. | §13 print check. |
| S7 | The site stays fast, private and dependency-free. | §13 third-party and size checks. |

### Non-goals

- Not a complete archive of everything I have done. Older or off-focus work goes into a compact
  archive, or comes off the site.
- **Don't advertise skills I don't want to be hired for.** Low-level device bring-up, operating-system
  and driver configuration for sensors, and SDR lab work stay in the experience timeline as background.
  They are not selling points, pillars, skills chips or featured projects.

---

## 2. Positioning

### One line

> **I turn algorithms and simulation into product advantage.**

### Focus

> **Human-in-the-loop AI**: systems where people and AI share decisions. That means decision support
> under uncertainty, anomaly detection, simulation-based validation, and making AI useful inside real
> workflows without losing control, reliability or trust.

### The three pillars

Every page, project and article must fit at least one pillar. If it fits none, it goes into the archive
or comes off the site.

| Pillar | Key (CSS suffix) | One-sentence promise | Proof already on the site |
|---|---|---|---|
| **Simulation before reality** | `sim` | I build the simulator before the product, so problems turn up at desk speed and field tests are used for calibration. | Drone validation platform (95% of physical flight tests replaced; $200K product; 10×+ iteration speed). Synthetic visual data. Unreal and HoloLens simulators. |
| **Algorithms for decisions under uncertainty** | `algo` | I design algorithms that turn noisy data into decisions someone can defend. | Lottery platform (1M+ daily events, real-time fraud and anomaly detection). RF anomaly detection with ML. Two patents in wireless location estimation. |
| **People and AI, deciding together** | `hitl` | I decide where the AI acts, where it asks and how a person stays in control, and I use AI daily to build faster without lowering the bar. | MSc Cognitive Systems. CognitiveLab. KnowledgeForge (local LLM). Mostly Harmless Commander and the RF power analyzer (agentic development). AI-assisted product management article. |

### Target roles

Senior or lead roles where product, algorithms and architecture meet. The order is set in owner
decision D3 (§11). Default order:

1. Technical product lead or principal PM for AI-powered products
2. AI or decision-systems architect (human-in-the-loop, decision support)
3. Product engineer focused on AI prototyping
4. Simulation and real-time 3D lead (Unreal Engine)

### Target sectors

Sectors where reliability matters and AI decisions affect real operations. Default list, to be confirmed
in D4: industrial operations and energy · mobility and logistics · fintech, fraud and risk ·
simulation, digital twins and robotics · health and cognitive technology · real-time 3D tooling.

### Audiences, in priority order

1. **Decision-makers who hire or fund**: Heads of Product or Engineering, CTOs, founders. They read the
   first screen, one case study and the contact page. Write for them first.
2. **Recruiters**: they skim for role titles, keywords, years and location. Make sure those are in
   plain text, in headings and in the JSON-LD.
3. **Peers and practitioners**: they read the articles. Articles bring in the first two audiences.

---

## 3. Voice and content rules

1. **First person, specific, calm.** "I decided…", "the team built…", "it cut…". No hype words:
   *passionate, cutting-edge, revolutionary, leverage, synergy, world-class, rockstar*.
2. **Clear attribution.** Every case study says exactly what *I* decided, designed, built or led, and
   credits the team for the rest. Ownership must be unmistakable, and never overstated.
3. **Results in money, time or risk.** Every case study ends with a *Result* block: "€X saved",
   "N weeks to M days", "fewer field trials", "new product line worth $Y". Give each number its context
   ("for comparable test scope", "in the first two years").
4. **Show the reasoning.** Explain the trade-off, the alternative I rejected, and why. That is what
   decision-makers are buying.
5. **Sector-neutral, people-first framing.** Describe work by the decision it improves and the people it
   helps. Use the vocabulary table below.
6. **Confidentiality.** Generalise customer, employer and product details. No customer names, no
   deployment countries, nothing about a current employer's products beyond what is already public.
   End such pages with `<p class="note">Details are generalised to protect proprietary and customer
   information.</p>`. The owner clears any new current-employer content before it is published.
7. **Spelling:** British English, as on the current site (*localisation, prioritisation, commercialised*).
8. **Plain HTML text for keywords.** Role titles, skills and sectors must appear as real text, not only
   in images.

### Vocabulary

| Avoid | Use instead |
|---|---|
| target localisation; projects a calculated target position | location estimation; AR overlay that shows a computed location in the camera view |
| signal intelligence; RF & signal intelligence | RF sensing and signal analysis (background only) |
| cyber-intelligence hardware | hardware products |
| mission-critical | high-stakes; reliability-critical |
| Hunter–Evader; hunters | pursuit–evasion; multi-agent co-evolution (agents: *pursuer* and *evader*) |
| operator (as the only word for a user) | user, operator, analyst, team: whoever it really is |
| "I build complex systems end to end" | the one-line positioning in §2 |
| Five disciplines | the three pillars |

---

## 4. Information architecture

**URLs stay where they are.** Only labels change. A page that moves leaves a redirect stub (§10).

| Nav label | URL | Purpose |
|---|---|---|
| **Work** | `/projects/` | Four featured case studies, then an archive grouped by pillar. |
| **Writing** | `/articles/` | Articles, newest first. |
| **About** | `/about/` | Story, experience, skills, education, patents, languages. Prints as the CV. |
| **Work with me** (styled as a button) | `/work-with-me/` *(new)* | The roles I want, how I can help, how I work, and contact. |

Footer only: **Now** (`/now/`, new), **CV (PDF)** (`/assets/cv/Slobodan-Ninkov-CV.pdf`, new), Email,
LinkedIn, GitHub, RSS, Impressum, Datenschutz.

**Research** leaves the navigation. Its pages are merged or moved (§10).

```
/                        Home
/projects/               Work: featured + archive by pillar
/projects/<slug>/        Case study (featured) or project page (archive)
/articles/               Writing
/articles/<slug>/        Article
/about/                  About + CV (print)
/work-with-me/           NEW
/now/                    NEW
/assets/cv/…pdf          NEW, exported from /about/ (§9)
```

---

## 5. Page specifications

### 5.1 Home (`/`)

Order of sections, top to bottom:

1. **Hero**
   - Eyebrow: `Technical product lead · Systems architect · Human-in-the-loop AI`
   - H1: **I turn algorithms and simulation into product advantage.**
   - Subtitle (draft, editable):
     > For 25 years I have built systems that have to work in the real world: a national lottery
     > platform handling a million events a day, a simulator that replaced 95% of physical flight tests,
     > a sensing platform taken from prototype to production. Now I focus on systems where people and AI
     > share decisions.
   - Status line (muted): `Technical Product Manager at GSMK, Berlin · MSc Cognitive Systems (2027) ·`
     followed by the availability text from D1.
   - Actions: **See the work** (primary, `/projects/`) · **Work with me** · **Download CV**.
   - Headshot (D5) to the right from 60 rem up, above the text on mobile. Square, rounded, max 220 px.
   - **Size constraint:** at 1440×900, the H1, subtitle, actions and the top of the proof strip are all
     visible without scrolling. Cap the hero H1 at `clamp(2.2rem, 1.6rem + 2.6vw, 3.6rem)` and max
     width at `20ch`.

2. **Proof strip**: exactly four metrics. Each has a number, a label that says what it is and my role in
   it, and a link to the case study. Defaults:
   - **95%** of physical flight tests replaced by a simulator I designed and built → simulation case study
   - **1M+** events a day with real-time fraud detection, on a platform I architected → lottery case study
   - **€10M+** in sales within two years that new product capabilities I led contributed to → simulation case study
     (keep "contributed to": the About page states it that way)
   - **2** patents in wireless location estimation → `/about/#patents`

   The "€2M+ distributed sensing platform" metric is not shown until D10 says what the figure is
   (budget, revenue or contract value).

3. **What I'm best at**: the three pillars from §2 as three columns. Each has a title, two sentences
   and one "See the proof →" link. This replaces "Five disciplines, one systems mindset".

4. **Selected work**: the four featured case-study cards (§6), each **with an image** (16:9 thumbnail,
   §8).

5. **Writing**: the three newest articles (date, topic, reading time, title, one-line summary). Heading:
   "Writing", not "Recent articles".

6. **Now**: two or three lines copied from `/now/`, with its date and a link.

7. **Contact callout**: a heading ("Let's talk about your hard problem"), one sentence from D1/D2, and
   buttons for Email, LinkedIn and Work with me.

Remove from the home page: the five disciplines block and the "Explore the site" cards (they duplicate
the navigation).

### 5.2 Work (`/projects/`)

- Page head: H1 "Work"; lede: "Case studies first: what the problem was, what I decided and what it
  was worth. Below them, an archive of prototypes, experiments and open-source projects."
- **Featured**: the four case-study cards, with images.
- **Archive**, grouped under the three pillar headings (§10 assigns each project). Use compact cards: title,
  one line, year, status, pillar chip.
- Remove the "Index by discipline" table.

### 5.3 Case study (featured `/projects/<slug>/`)

Two-column layout (sticky facts panel and prose), as now. Facts panel fields, in order:
**Role · Team · Period · Status · Pillars · Stack · Result**, plus links.

Prose structure, with these `h2` headings:

1. **The problem**: who was affected, what it cost, why it was hard. (2–4 short paragraphs.)
2. **Constraints**: regulation, hardware, budget, time, data, safety.
3. **What I did**: my decisions and the alternatives I rejected. Name my role explicitly.
4. **How it works**: the algorithm or simulation at the heart of it, with **one diagram or screenshot**
   (SVG preferred, with a caption and alt text).
5. **Result**: numbers in money, time or risk, each with context. Also give this as a short `<ul>`.
6. **What I'd do differently today**: including how today's AI tools would change it. This shows
   current thinking.
7. **Related**: links to the article(s) and archive projects.

Length: 800–1,500 words. Each case study also gets its own Open Graph image (§9).

### 5.4 Archive project page (`/projects/<slug>/`)

Keep the existing template. Minimum: Problem → What I built → Result, 150–400 words, plus the facts
panel. Replace discipline chips with pillar chips. Apply the vocabulary table.

### 5.5 Writing (`/articles/` and articles)

- Keep the current list layout and every existing URL.
- Every new article: at least 800 words and at least one figure, and it is tagged with a pillar.
- Each article ends with a short "If you're working on something like this, write to me" line linking
  to `/work-with-me/`.

### 5.6 About (`/about/`)

1. Page head: H1 "About"; lede is a 3–4 sentence story. Draft:
   > I have spent 25 years making complex systems useful for the people who rely on them: as a
   > developer, as the architect of a national lottery's transaction platform, as a product owner for
   > simulation-heavy hardware products, and today as a Technical Product Manager. The thread is the same
   > throughout: algorithms and simulation, used to make better product decisions earlier. My MSc in
   > Cognitive Systems is about the next step: systems where people and AI decide together.
2. Headshot.
3. **Experience** timeline: keep it, rewrite bullets in the §3 voice, and apply the vocabulary table.
   Keep the RF and SDR background as facts, not as selling points.
4. **Skills**, reorganised into four groups. List only skills I want to be hired for:
   - *AI & algorithms*: LLM and agent prototyping, local LLMs, RAG and embeddings, knowledge graphs,
     anomaly and fraud detection, evidence fusion, reinforcement learning (PPO, SAC), PyTorch.
   - *Simulation & real-time 3D*: Unreal Engine, Unity, synthetic data, digital twins, sim-to-real
     validation, VR and AR.
   - *Product leadership*: strategy and roadmaps, discovery, prioritisation, release planning,
     stakeholder alignment, field validation, team leadership (10-person cross-functional team).
   - *Architecture & engineering*: distributed systems, data platforms and ETL, integration and APIs,
     Python, C++, C#, Rust, SQL, Claude Code, Codex.
5. **MSc Cognitive Systems** (`id="msc"`): 3–5 sentences on the research direction, moved from
   `/research/cognitive-systems/`: human-AI teaming, decision-making under uncertainty, escalation
   instead of guessing, operator workload.
6. **Education**, **Patents** (`id="patents"`, with the text from `/research/wireless-geolocation-patents/`)
   and **Languages**.
7. Remove the "Roles I have held" table.

**Print (the CV):** see §8, "Print". Page 1 must start with name, title line, email, website,
LinkedIn, GitHub and location.

### 5.7 Work with me (`/work-with-me/`, new)

Sections:

1. **H1:** "Work with me". Lede: the availability text from D1.
2. **Roles I'm interested in**: the D3 list, one line each on what I would bring.
3. **How I can help your team**: shown only if D2 = yes. Three offers, each with a title, a
   two-sentence description and the result it aims for:
   - *From AI prototype to product plan*: turn a promising AI prototype into a delivery plan with
     explicit gates for data, security, latency and cost.
   - *Simulation-first validation*: design a simulator and synthetic-data loop that moves testing
     from the field to the desk.
   - *Decision-support design review*: where the algorithm should decide, where a person should, and
     how you will know it works.
4. **How I work**: four or five principles: prototype before slides · make trade-offs explicit ·
   small teams with clear ownership · validate before reality does · measure the result in money and time.
5. **Good fit / not a good fit**: two short lists. Good fit: products where algorithms or simulation are
   the advantage, and teams that want AI in real workflows and not as a demo. Not a good fit:
   `<!-- TODO(owner): list -->`.
6. **Contact**: email button, LinkedIn, and "A good first email says what you're building, what's hard
   about it and what a good outcome would be."

### 5.8 Now (`/now/`, new)

A dated page, updated monthly (see nownownow.com for the convention). Sections: *Building* ·
*Learning* · *Writing next* · *Open to* (the D1 line). Keep it under 200 words. Show "Updated
<date>" at the top in `<time datetime="YYYY-MM-DD">`.

---

## 6. Featured case studies

| # | Slug (existing unless noted) | New title (outcome-led) | Pillars | Main source material |
|---|---|---|---|---|
| 1 | `simulation-validation-platform` | Replacing 95% of flight tests with a simulator | sim, algo | Current page, plus `/articles/simulation-validation/` and `/research/sim-to-real-validation/` |
| 2 | `lottery-transaction-platform` | Real-time fraud detection at a million events a day | algo | Current page, plus `/articles/evolution-of-itsystem/` |
| 3 | `ai-assisted-algorithm-development` **(new)** | From AI prototype to production algorithm | hitl, algo | Owner interview (below) and `/articles/ai-supported-product-management/` |
| 4 | `distributed-sensing-platform` | Taking a sensing platform from prototype to production | hitl, sim | Current page and owner interview. Owner clears all wording. |

### Owner interview questions

Ask the owner these questions, and write the case studies from the answers, not from imagination.

**Case 1, simulation**
- What did one physical flight test cost in money and days, compared with one simulated run?
- Who used the simulator daily, and what changed in their week?
- How was it sold as a standalone $200K product, and to what kind of customer (generalised)?
- What would you build differently today (Unreal Engine, AI-generated scenarios)?

**Case 2, lottery**
- Which kinds of fraud or anomaly patterns did the system catch (generalised)?
- How did alerts reach people, and who decided what happened next? (This is the human-in-the-loop angle.)
- How were false positives handled, and what was the latency from event to alert?
- What did "95% less custom report development" mean in people, days or money?

**Case 3, AI-assisted algorithm development** (generalised; nothing employer-specific)
- What kind of problem did the algorithm solve, in generic terms?
- How did you use AI tools in the discovery loop (which tools, what cadence)?
- What gate decided that an algorithm was ready for production?
- What runs in production, and why is it a deterministic, testable algorithm rather than a model at
  runtime?
- What measurable result did it have (time to prototype, accuracy, false-alarm rate)?

**Case 4, sensing platform** (generalised; owner clears the final text)
- Which product decisions did you own, and which trade-off are you proudest of?
- How did you run the 10-person team (cadence, rituals, how priorities were set)?
- How did validation before the field change cost or risk?
- What does "€2M+" refer to (D10)?

---

## 7. Writing plan

Writing is the main way to show current thinking, and it brings in decision-makers. Cadence: **one
article a month**, at least 800 words, at least one figure, each tagged with a pillar. Backlog, in
priority order:

1. **Evidence fusion for anomaly detection: Dempster–Shafer with a worked example** (algo). Synthetic
   data only. Phase 3 adds an interactive demo (§8).
2. **When should the AI decide? Designing escalation in human-in-the-loop systems** (hitl). Draws on the MSc.
3. **Build the simulator before the product** (sim). The general argument, linking to case 1.
4. **The best-value system: how I decide what to build** (all three). A decision framework for cost, risk and
   usefulness.
5. **Local LLM knowledge graphs: what worked in KnowledgeForge and what didn't** (hitl).
6. **What 13 cognitive tests taught me about designing for people** (hitl). From CognitiveLab.

Fixes to existing articles:

- `few-lessons-from-failed-startup`: change the title and H1 to "A few lessons from a failed startup"
  (keep the slug). Remove the sentence starting "This experience strongly influenced how I think about
  analytics and data work today", which belongs to a different article.
- `ai-supported-product-management`: 194 words. Expand it to 800+ words with a diagram of the two tracks
  and their gates, or link it to case study 3 as its companion. Keep the URL.

---

## 8. Design

Keep the current design system: system fonts, warm off-white, one teal accent, full dark theme,
tokens in `assets/css/site.css`. It is fast and accessible. Change only the following.

**Pillar colours** replace the five discipline colours (reuse the existing values):

```css
--c-sim:  #0b5f73;  --c-sim-bg:  #e3f0f2;   /* dark: #6fcadb / #12303a */
--c-algo: #1f4f99;  --c-algo-bg: #e7eefa;   /* dark: #93b5f2 / #17243d */
--c-hitl: #8a4b0f;  --c-hitl-bg: #fbefe2;   /* dark: #f0b070 / #3a2614 */
```

Classes: `.chip--sim`, `.chip--algo`, `.chip--hitl`, `.pillar--sim` and so on. Delete the old
discipline classes once nothing uses them.

**New components**

| Component | Markup | Notes |
|---|---|---|
| Card image | `<img class="card__img" src="…" width="640" height="360" alt="…" loading="lazy">` as the first child of `.card` | `aspect-ratio: 16/9; object-fit: cover; border-radius` matching the card's top corners. Always set `width` and `height`. |
| Headshot | `<img class="portrait" …>` | Square, `border-radius: 12px`, max 220 px wide. |
| Pillar column | `<div class="pillar pillar--algo">` with `h3`, `p`, link | Coloured top border, like the old `.discipline`. |
| Nav call to action | `<a class="nav-cta" href="/work-with-me/">Work with me</a>` | Small button style in the header. Keep it visible on mobile. |
| Print-only CV header | `<div class="print-only cv-head">` | Hidden on screen, shown in print. |
| Demo block | `<figure class="demo">` with a static `<img>` or `<svg>` fallback inside | For Phase 3 interactive demos. |

**Print** (`@media print`):

- Show `.print-only` (`display: block`) and hide everything with `.screen-only`.
- The `.cv-head` block on `/about/` contains: **Slobodan Ninkov**, the title line, email,
  ninkovslobodan.com, LinkedIn URL, GitHub URL, and "Berlin, Germany".
- Hide in print: the headshot (optional), the pillars, and the "MSc" prose if it pushes past 3 pages.
- Target: **3 A4 pages or fewer.**

**Images**

- Store them under `assets/img/<section>/`. At most 1600 px wide and **200 KB or less** each. Thumbnails
  are 640×360 and 60 KB or less.
- Compress before committing, for example `pngquant --quality=65-85` or `cwebp -q 80`. Recompress the
  existing `assets/img/projects/mindmap3d/` files (828 KB in total).
- Every image needs meaningful `alt` text, `width` and `height`, and `loading="lazy"` (except the hero
  headshot).

**Interactive demos (Phase 3 only)**

The site stays JavaScript-free, except for:

- `/mostlyharmless.html` (as now), and
- demo figures inside articles: one self-contained ES module per demo in
  `assets/js/demos/<name>.js`, loaded with `<script type="module">` on that page only. No frameworks,
  no CDNs, and no network requests.

The page must be fully readable without JavaScript, using the static fallback inside `figure.demo`.
First demo: a Dempster–Shafer evidence-combination explorer for article 1.

---

## 9. Metadata, social and files

**Every page**

- A unique `<title>` in the form `Page · Slobodan Ninkov`. The home page is
  `Slobodan Ninkov · Algorithms, simulation and human-in-the-loop AI`.
- A meta description of 150–160 characters, and `canonical`.
- `og:title`: the full page title (not just "About"). Also `og:description`, `og:url`, `og:type`.
- **`og:image` on every page**: 1200×630 PNG, absolute URL, with `og:image:width`, `og:image:height`
  and `og:image:alt`. Use `twitter:card` = `summary_large_image`.
  - Default: `/assets/img/og/default.png`: name, the one-line positioning, ninkovslobodan.com.
  - Each featured case study and each new article gets its own image in `/assets/img/og/<slug>.png`.
  - To make one without a build step: write a 1200×630 HTML card, then
    `google-chrome --headless --screenshot=assets/img/og/<slug>.png --window-size=1200,630 card.html`.
    Commit only the PNG.

**JSON-LD `Person`** (home and About):

- `jobTitle`: "Technical Product Manager"; add `description` with the one-line positioning; add `image` (the headshot).
- `knowsAbout`: Human-in-the-loop AI, Decision support systems, Anomaly detection, Simulation-based
  validation, Synthetic data, Product management, Systems architecture, Unreal Engine, Cognitive systems.
  Remove "RF systems".
- Keep `sameAs` (LinkedIn, GitHub).

**CV PDF**

After the print styles are done, export the CV with:

```bash
python3 -m http.server 8000 &
google-chrome --headless --no-pdf-header-footer \
  --print-to-pdf=assets/cv/Slobodan-Ninkov-CV.pdf http://localhost:8000/about/
```

Re-export it whenever `/about/` changes. Link it from the hero, the footer and `/work-with-me/`.

**Other files:** update `sitemap.xml` (add new pages, remove redirected ones, set `lastmod`) and
`feed.xml` (new articles), and add `/work-with-me/` and `/now/` to the 404 page's links.

---

## 10. Content migration

Every current URL and what happens to it. A **redirect** is a stub `index.html` at the old path with
`<meta http-equiv="refresh" content="0; url=/new/">`, `<link rel="canonical" href="https://ninkovslobodan.com/new/">`,
`<meta name="robots" content="noindex">` and a plain link. Copy `labs/index.html` as the template.

| URL | Action | Pillar | Notes |
|---|---|---|---|
| `/` | Rebuild | – | §5.1 |
| `/about/` | Rewrite | – | §5.6 |
| `/projects/` | Rebuild as **Work** | – | §5.2 |
| `/projects/simulation-validation-platform/` | **Featured case 1**; expand | sim, algo | Merge in `/research/sim-to-real-validation/`. |
| `/projects/lottery-transaction-platform/` | **Featured case 2**; expand | algo | Link to the evolution article. |
| `/projects/ai-assisted-algorithm-development/` | **New, featured case 3** | hitl, algo | From the owner interview. |
| `/projects/distributed-sensing-platform/` | **Featured case 4**; reframe | hitl, sim | Owner clears all wording. Product leadership angle. |
| `/projects/knowledgeforge/` | Archive | hitl | Keep. |
| `/projects/mindmap3d/` | Archive | hitl | Fix the tags: not Unreal. Recompress the images. |
| `/projects/cognitive-lab/` | Archive | hitl | Link from About (MSc). |
| `/projects/mostly-harmless-commander/` | Archive | hitl | Keep. Fix the tags: Three.js, not Unreal. |
| `/projects/rf-power-analyzer/` | Archive | hitl | Frame as an experiment in AI code generation. |
| `/projects/autonomous-systems/` | Archive; retitle | sim, hitl | "Multi-agent co-evolution with reinforcement learning" (keep the slug). |
| `/projects/synthetic-visual-data/` | Archive | sim | Check that the Terra Cognitive dates match the CV (D9). |
| `/projects/unreal-flight-simulator/` | Archive | sim | Keep. |
| `/projects/hololens-simulator/` | Archive | sim | Keep. |
| `/projects/vr-ar-sales-tools/` | Archive; retitle and rewrite | sim | "VR product training & AR field overlay". Apply the vocabulary table. |
| `/projects/serbian-azbuka-for-kids/` | Archive | – | Under "Other" at the bottom of the archive. |
| `/projects/rf-anomaly-detection/` | **New location** for the research page | algo | Content moved from `/research/rf-anomaly-detection/`. |
| `/research/` | Redirect → `/projects/` | – | Remove from navigation. |
| `/research/cognitive-systems/` | Redirect → `/about/#msc` | – | Content moved to About. |
| `/research/sim-to-real-validation/` | Redirect → `/projects/simulation-validation-platform/` | – | Content merged into case 1. |
| `/research/rf-anomaly-detection/` | Redirect → `/projects/rf-anomaly-detection/` | – | |
| `/research/wireless-geolocation-patents/` | Redirect → `/about/#patents` | – | |
| `/research/sdr-cellular-lab-notes/` | Redirect → `/projects/` | – | **Content removed from the site.** Off-focus. |
| `/articles/` and all 5 articles | Keep | as tagged | Fixes in §7. |
| `/labs/` | Redirect target becomes `/projects/` | – | |
| `/ideas/` | Keep redirect → `/articles/` | – | |
| `/work-with-me/`, `/now/` | New | – | §5.7, §5.8 |
| `/impressum/`, `/datenschutz/`, `/404.html`, `/mostlyharmless.html` | Keep | – | Update Datenschutz only if D7 adds analytics. |

---

## 11. Owner decisions

The agent uses the default until the owner changes it. Record the decision in this table.

| # | Decision | Default |
|---|---|---|
| D1 | Availability text | "Not actively looking. Always happy to talk about hard problems in human-in-the-loop AI and simulation." Alternatives: "Open to conversations about senior roles" · "Available from <month year>". |
| D2 | Offer advisory or consulting work on `/work-with-me/` | **Off** until the owner confirms that the employment contract allows side work. The copy in §5.7 is ready to switch on. |
| D3 | Order of target roles | As in §2. |
| D4 | Target sectors | As in §2. |
| D5 | Headshot | Yes: `assets/img/slobodan-ninkov.jpg`, square, 800×800, ≤ 100 KB. TODO(owner): supply the photo. |
| D6 | Email on the own domain (e.g. `hello@ninkovslobodan.com`, forwarded to Gmail) | Recommended. Needs a mail-forwarding service and MX records at the registrar. GitHub Pages is unaffected. Keep the Gmail address until it works. |
| D7 | Analytics | **None**, as now. If added, use a cookie-less tool and update `/datenschutz/` and the footer line in the same commit. |
| D8 | Location line | "Berlin · EU · Remote" |
| D9 | Terra Cognitive dates | The site says 2023–2025. TODO(owner): confirm, and make the site, CV and LinkedIn match. |
| D10 | Meaning of "€2M+" on the sensing platform | TODO(owner): budget, revenue or contract value? Hidden from the proof strip until answered. |

---

## 12. Phases

**Phase 1: positioning and fixes** (about one weekend)

- New home page (§5.1) with the proof strip, pillars and featured cards. Use existing images as
  thumbnails where they exist, and plain cards otherwise.
- New navigation and footer on every page (§4).
- Apply the vocabulary table across all pages (§3), and swap discipline chips for pillar chips.
- Research pages: redirects and moves (§10). Remove the SDR lab notes.
- Print CV header, CV PDF, `og:image` default, `og:title` fixes, JSON-LD update (§8, §9).
- Article fixes (§7). Update `sitemap.xml`.

**Phase 2: depth**

- Four featured case studies written from the owner interviews (§6), each with a figure and an OG image.
- `/about/` rewrite, `/work-with-me/`, `/now/`, headshot.
- Archive pages re-tagged and tidied. Images recompressed.

**Phase 3: momentum** (ongoing)

- One article a month from the §7 backlog.
- The first interactive demo (Dempster–Shafer explorer), then one per pillar over time.
- Monthly: update `/now/`, check D1, re-export the CV if About changed.
- Quarterly: reread §1 and §2. Retire or archive anything that no longer fits a pillar.

---

## 13. Checks before merging

Run from the repository root with a local server (`python3 -m http.server 8000`).

```bash
# 1. Vocabulary: should print nothing.
#    (The SDR lab notes are deleted and the research stubs are redirects, so no exclusions are needed.)
grep -rniE 'target locali|signal intelligence|cyber-intelligence|mission-critical|hunter' \
  --include='*.html' .

# 2. Third-party resources: should print nothing (except links the visitor clicks).
grep -rnE '<(script|img|iframe|video|audio|source)[^>]* src="(https?:)?//|rel="stylesheet"[^>]*href="(https?:)?//' \
  --include='*.html' .

# 3. Legal footer: only redirect stubs may appear.
grep -rL 'href="/impressum/"' --include='*.html' .

# 4. Every page has og:image: should print nothing (except redirect stubs and mostlyharmless.html).
grep -rL 'property="og:image"' --include='*.html' .

# 5. Printed CV has name and contact details on page 1.
google-chrome --headless --no-pdf-header-footer --print-to-pdf=/tmp/cv.pdf http://localhost:8000/about/
pdftotext -l 1 /tmp/cv.pdf - | grep -cE 'Slobodan Ninkov|@|linkedin'   # expect 3 or more
python3 -c "import pypdf;print(len(pypdf.PdfReader('/tmp/cv.pdf').pages),'pages (max 3)')"
```

```bash
# 6. Internal links: should print an empty list.
python3 - <<'EOF'
import re, glob, os
bad = []
for f in glob.glob('**/*.html', recursive=True):
    s = open(f, encoding='utf-8').read()
    for h in re.findall(r'(?:href|src)="(/[^"#?]*)', s):
        p = h.lstrip('/')
        if not any(os.path.isfile(c) for c in ([p, os.path.join(p, 'index.html')] if p else ['index.html'])):
            bad.append((f, h))
print('broken internal links:', bad)
EOF
```

Manual checks:

- [ ] **First screen** at 1440×900 and at 390×844, in light and dark mode: the H1, subtitle and
      actions are visible, and on desktop the top of the proof strip too.
- [ ] **10-second test** (S1) with one person who doesn't know me.
- [ ] Every number on the page has context and matches the CV. Nothing is invented. All TODOs are listed
      in the pull request.
- [ ] Keyboard only: the skip link works, focus is visible, and every action can be reached.
- [ ] LinkedIn Post Inspector shows the image, title and description for `/`, `/about/` and one case study.
- [ ] Images: each is 200 KB or less, has `alt`, and has `width` and `height`.
- [ ] `sitemap.xml` lists every live page and no redirect stubs. `feed.xml` is updated.
- [ ] Nothing confidential (§3 rule 6). The owner has approved any current-employer wording.

---

## 14. Technical conventions (unchanged from version 1)

- **Stack:** plain static HTML plus one stylesheet (`assets/css/site.css`), served by GitHub Pages from
  `master` / root. `.nojekyll` and `CNAME` stay. No build step, framework, package manager, web fonts,
  CDN, analytics or tracking.
- **Links:** always root-relative (`/projects/`), never `../`. URLs end in `/` and map to
  `<folder>/index.html`.
- **Never rename a published slug.** If a page moves, leave a redirect stub (§10).
- **Page skeleton:** copy an existing page of the same kind. Each has the `<head>` metadata from §9, a skip link,
  `header.site-header` with `aria-current="page"` on the current section, `main#main` and
  `footer.site-footer` with the legal links.
- **Shared header and footer** are repeated in every file. Change them with a search-and-replace across
  `**/*.html`, then review the `git diff`.
- **Adding an article:** copy an existing article folder; update the metadata, `<time>`, reading time
  (words ÷ 220, rounded up), the article list, the home page's Writing section, `feed.xml` and `sitemap.xml`.
- **Adding a project:** copy `projects/knowledgeforge/`; update the metadata and facts panel; add the card
  to the right pillar in `/projects/` (and to the home page if featured); add it to `sitemap.xml`.
- **Accessibility:** landmarks, visible `:focus-visible`, contrast of 4.5:1 or more in both themes,
  `prefers-reduced-motion` respected, `lang="de"` on the German legal pages.
- **Datenschutz:** if anything adds a third-party request, cookie, form or analytics, update
  `/datenschutz/` in the same commit.
- **Local preview:** `python3 -m http.server 8000`, then open http://localhost:8000.
- **Deploy:** push to `master`. It goes live in about a minute.
