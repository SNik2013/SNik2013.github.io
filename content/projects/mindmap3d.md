---
title: "mindmap3d: layered 3D diagram editor"
short_title: mindmap3d
summary: "draw.io, but with depth: stack 2D diagram layers, connect nodes within and across layers, and orbit the result in 3D. About 3,500 lines of Rust with no 3D engine."
kind: personal
order: 120
context: Open source
period: "2026"
role: Designer & developer
topics: [realtime3d, sensing]
stack: [Rust, egui, OpenGL / wgpu, glam, JSON]
outcomes:
  - "~3,500 lines of Rust, 20 unit tests"
  - "Runs on Windows, Linux (incl. WSL2) and macOS"
image: /assets/img/projects/mindmap3d/screenshot.png
image_alt: "mindmap3d editor: layers panel, 3D viewport with stacked diagram layers, and properties panel."
links:
  - label: Source on GitHub
    url: https://github.com/SNik2013/mindmap3d
---

## Why

I needed to model how data points in **sensor-fusion models** depend on each other. Flat diagrams turn into spaghetti once dependencies cross subsystems. Putting each subsystem on its own layer and drawing the cross-layer links in 3D makes the structure readable: a crystal lattice of your dependencies.

## What it does

- Unlimited stacked layers with spacing, offset, colour, lock and visibility, switchable with keys 1–9.
- Double-click to add a node, Shift+drag to connect, box and multi-select, snap to grid, undo/redo.
- Cross-layer connections drawn as colour-gradient bonds.
- **Dependency highlighting:** select a node to see everything upstream and downstream, optionally limited by depth.
- Unreal-style fly navigation (WASD + Q/E) as well as orbit.
- Plain JSON files, so diagrams can be versioned and generated.

![Dependency highlighting along a Kalman filter chain across layers.](/assets/img/projects/mindmap3d/highlight.png "Dependency highlighting along a Kalman filter chain.")

## How it works

There is deliberately no 3D engine. Projection is done in software with a first-person/orbit camera, and the scene is drawn with egui's 2D painter using a painter's algorithm (planes, then edges, then nodes, far to near). Picking happens in screen space, undo works through per-frame document snapshots, and dependency walks are breadth-first searches. The renderer uses OpenGL by default, with wgpu as an option.
