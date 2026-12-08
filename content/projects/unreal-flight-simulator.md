---
title: Multiplayer flight training simulator in Unreal Engine
short_title: Multiplayer flight training simulator
summary: A freelance multiplayer flight simulator for training, built in Unreal Engine with JSBSim flight dynamics, Cesium geospatial terrain and SimConnect integration, written in C++.
kind: professional
order: 70
context: Freelance
period: "2023"
role: Freelance developer (C++ / Unreal Engine)
topics: [realtime3d, simulation]
stack: [C++, Unreal Engine, JSBSim, Cesium for Unreal, SimConnect]
image: /assets/img/projects/flight-simulator/scene-1.webp
image_alt: "A T-45-style jet trainer in Navy livery flying over photogrammetric terrain."
gallery:
  - src: /assets/img/projects/flight-simulator/scene-2.webp
    alt: "Two jet trainers on a runway with debug overlays showing flight-model state such as throttle, fuel density, latitude and longitude."
    caption: Multiplayer session on the runway, with flight-model debug overlay.
  - src: /assets/img/projects/flight-simulator/cockpit-1.webp
    alt: "A jet trainer seen from behind, flying low over a town and river rendered from Cesium terrain."
    caption: Low-level flight over Cesium geospatial terrain.
  - src: /assets/img/projects/flight-simulator/cockpit-2.webp
    alt: "Close-up of a jet trainer in flight over terrain."
    caption: Chase camera.
related: [projects/synthetic-visual-data, projects/hololens-simulator, projects/simulation-validation-platform]
---

## Objective

A flight simulator in which several trainees fly together in the same airspace, for training rather than entertainment: credible flight behaviour, real-world terrain and a shared multiplayer session.

## Approach

- **Flight dynamics from JSBSim**, the open-source flight dynamics model, rather than game physics, so aircraft behave according to their aerodynamic data.
- **Real-world terrain with Cesium** for Unreal, streaming geospatial tiles so training can happen over real locations.
- **SimConnect** integration in C++ to exchange simulation state with an external simulator.
- **Unreal Engine** for rendering, cameras, input and multiplayer replication, so the effort goes into flight behaviour and scenarios instead of engine plumbing.

## Connection to my other work

Flight simulation runs through my career: the [drone validation platform](/projects/simulation-validation-platform/) at UTX, the [MALE drone simulator and synthetic data generator](/projects/synthetic-visual-data/) at SN Terra Cognitive, and the [HoloLens battlespace view](/projects/hololens-simulator/).
