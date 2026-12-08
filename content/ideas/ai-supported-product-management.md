---
title: "AI is pushing product management toward a CAD-like workflow"
summary: "Dual-track product work in the age of AI: fast, AI-heavy discovery loosely coupled to gated, reliable delivery, with explicit integration checkpoints."
published: 2026-01-04
status: Exploring
topics: [product, ai]
related: [projects/mostly-harmless-commander, projects/rf-power-analyzer, projects/proxima-horizon]
---

## Core idea

AI is pushing product work toward a more model-driven, simulation-heavy, CAD-like workflow. Dual-track is becoming the norm:

- **Discovery:** fast, AI-heavy prototyping, simulation and evaluation. Ideas become working prototypes in hours, so the cost of exploring a wrong direction drops dramatically.
- **Delivery:** gated engineering, reliability, safety, cost and performance work, and controlled rollout. None of this got easier; some of it got harder, because prototypes now look finished long before they are.

The two tracks should be **loosely coupled with explicit integration checkpoints**: data (what the prototype was trained or evaluated on), security (what it touches), and latency and cost (what it will do at production scale).

## Counterarguments

The failure mode to avoid is letting a convincing discovery prototype skip those gates because it already "works". The opposite failure is equally real: forcing discovery through delivery-grade process and losing the speed that makes AI prototyping valuable in the first place.

## Evidence so far

Three personal data points on how fast discovery has become: the [RF power analyzer](/projects/rf-power-analyzer/) (two hours instead of weeks), [Mostly Harmless Commander](/projects/mostly-harmless-commander/) (a playable game without hand-written code) and [Proxima Horizon](/projects/proxima-horizon/) (a content-heavy game generated under direction). None of them has been through a delivery track, which is exactly the point.

## Next experiment

Take one AI-built prototype through explicit data, security and cost checkpoints, and record how much of it survives.
