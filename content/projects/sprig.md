---
title: "Sprig: concept graphs and mind maps you and your AI assistant edit together"
short_title: Sprig
summary: "A local Rust editor for concept graphs and mind maps. One Windows executable runs either the native desktop editor or an MCP server, so you can draw a graph by hand and edit the same graph from an AI assistant."
kind: personal
order: 115
context: Open source
period: "2026"
role: Designer & developer
status: Prototype
topics: [ai, data]
stack: [Rust, egui, wgpu, Model Context Protocol (stdio JSON-RPC), JSON, SVG]
outcomes:
  - "~6,600 lines of Rust; one executable for both the editor and the MCP server"
  - "23 MCP tools; setup generated for Codex and LM Studio"
image: /assets/img/projects/sprig/concept-graph.webp
image_alt: "Sprig editor showing a concept graph of what neural networks require, which tools they use, and how the concepts fit together."
related: [projects/mindmap3d, projects/knowledgeforge]
links:
  - label: Source on GitHub
    url: https://github.com/SNik2013/sprig
---

## Why

Mind-mapping tools treat AI as a chat box bolted onto the side. I wanted the opposite: a plain local graph that I can draw by hand *and* that an assistant can read and change through the same operations, with no cloud service in between. Both sides work against one JSON workspace on disk.

## What it does

- **Two kinds of map.** Free-form mind maps with coloured branches, links and embedded images, and concept graphs whose relationships carry meaning (requires, part of, is a, uses, example of, contrasts with, related to).
- **Graph queries.** Neighbourhood search up to five hops, and *dependency order*: follow `REQUIRES` edges to answer "what do I need to learn first?", with cycles reported instead of silently broken.
- **Keyboard-first editing.** Tab adds a child, Enter a sibling, Insert renames in place; connections get their own arrowheads, stroke and colour.
- **MCP server.** Start the same binary with `--mcp` and an assistant such as Codex or LM Studio gets 23 tools to create, query and rearrange maps. The desktop app generates the client configuration.
- **Export** to SVG, or save an editable JSON copy.

![Japan Trip mind map with coloured branches, links and embedded illustrations.](/assets/img/projects/sprig/mind-map.webp "A mind map with coloured branches, links and embedded images.")

## How it works

- **Transactions, not hope.** The server applies a batch of operations to an in-memory copy and commits only if every one succeeds. The store locks the read–modify–write sequence, stages the changed files and commits by renaming, so the editor and several MCP clients can share one workspace.
- **Stale edits are rejected.** Every graph change advances a revision. If the desktop form was opened at an older revision than the one on disk, the save is refused rather than overwriting what the assistant just did.
- **One geometry for screen and export.** The native renderer computes card layout and connection paths once and draws them either with egui or into an SVG string, so exports match the canvas and hit testing uses the same shapes.
- **Iterative graph traversal.** Dependency order uses an explicit stack and post-order walk, emitting shared prerequisites once; the layout uses a simple force-directed arrangement that respects pinned nodes.
