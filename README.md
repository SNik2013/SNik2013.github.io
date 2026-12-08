# ninkovslobodan.com

Capability portfolio of Slobodan Ninkov: **Projects** (what I built), **Articles** (what I understand), **Ideas** (open questions), plus **About**.

Static HTML served by GitHub Pages from `master` (root). Pages are generated from Markdown in `content/` by `tools/build.py` (Python 3 standard library only, no dependencies). The generated HTML is committed, so what is in the repository is exactly what is served. No external fonts, CDNs, analytics, cookies or tracking.

```bash
python3 tools/build.py            # regenerate the site
python3 tools/build.py --check    # validate content and links only
python3 -m http.server 8000       # preview at http://localhost:8000
```

See [BUILD.md](BUILD.md) for the content model and how to add entries.
