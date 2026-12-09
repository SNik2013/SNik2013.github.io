---
title: MALE drone flight simulator & synthetic data generator
short_title: Drone flight simulator & synthetic data
summary: A multiplayer simulator for operational training of medium-altitude long-endurance (MALE) drones, and a synthetic data generator on top of it that renders labelled imagery for training and testing drone AI.
kind: professional
order: 50
featured: true
context: SN Terra Cognitive
period: 2023 – 2025
role: "Founder & Technical Product Lead: product definition, technical architecture, prototyping and customer-oriented delivery"
status: Archived
topics: [simulation, realtime3d, product, ai]
image: /assets/img/projects/drone-simulator.webp
image_alt: "Drone simulator: flight instruments with altitude and pitch ladder, a satellite map with the drone position, and the simulated camera view of farmland."
stack: [Unreal Engine, Cesium (geospatial terrain), JSBSim (flight dynamics), Synthetic data, Python]
outcomes:
  - "Working system from concept to customer demos"
  - "Hard-won lessons on positioning and distribution"
related: [articles/few-lessons-from-failed-startup, projects/unreal-flight-simulator, projects/simulation-validation-platform]
links:
  - label: Video — simulator demo 1
    url: https://youtu.be/ny3_99Cb460
  - label: Video — simulator demo 2
    url: https://youtu.be/drwF3F-9DuU
  - label: Video — simulator demo 3
    url: https://youtu.be/KAoOGesWZNM
  - label: Video — simulator demo 4
    url: https://youtu.be/upk2Tb_Aa1g
---

## The bet

Training drone operators and drone AI both need flight time, and real flight time is expensive, slow and sometimes dangerous. A simulator can provide multiplayer operational training, and the same simulated scenes can generate field-like imagery with perfect labels, including the edge cases that are rarely captured in the field.

## What I built

- A **MALE drone flight simulator** for multiplayer and operational training, built in Unreal Engine with Cesium for real-world geospatial terrain and JSBSim for flight dynamics.
- A **synthetic data generator** on top of it that renders simulated scenes and exports labelled imagery for training and evaluating drone perception models.

I owned product definition, technical architecture and prototyping, and took the system from concept to customer demos. Videos of the simulator are linked in the sidebar; they open on YouTube.

## What happened

The technology worked; the business did not. The need was real, but positioning a "product with customisation", long defence-adjacent procurement cycles and too little distribution made traction hard. I wrote up the lessons in [Few lessons from a failed startup](/articles/few-lessons-from-failed-startup/).
