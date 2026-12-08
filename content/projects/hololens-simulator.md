---
title: "HoloLens battlespace: Prepar3D air picture in mixed reality"
short_title: HoloLens battlespace view
summary: A freelance mixed-reality tool that extracts the live air picture from the Prepar3D simulator over SimConnect and presents it as a 3D battlespace on Microsoft HoloLens, built in Unreal Engine.
kind: professional
order: 80
context: Freelance
period: "2022"
role: Freelance developer
topics: [realtime3d, simulation]
stack: [Unreal Engine, Microsoft HoloLens, Prepar3D, SimConnect, C++]
image: /assets/img/projects/hololens-battlespace/view-1.webp
image_alt: "Mixed-reality battlespace: aircraft models with speed, heading and altitude labels above a glowing grid and terrain contour lines."
gallery:
  - src: /assets/img/projects/hololens-battlespace/view-4.webp
    alt: "Hand-tracked HoloLens view of a jet and a ship over the battlespace grid, with flight trails."
    caption: Hand interaction in the HoloLens view; trails show recent flight paths.
  - src: /assets/img/projects/hololens-battlespace/view-3.webp
    alt: "Two aircraft highlighted with red and blue spheres, linked by a line, with speed, heading and altitude labels."
    caption: Selected aircraft with live speed, heading, altitude and vertical speed.
  - src: /assets/img/projects/hololens-battlespace/view-2.webp
    alt: "Wider view of the battlespace grid with several aircraft and terrain contours."
    caption: The full air picture over terrain contours.
related: [projects/vr-ar-sales-tools, projects/unreal-flight-simulator]
---

## Objective

Give a viewer a spatial, at-a-glance view of what is happening in a simulated airspace: every aircraft and vessel in the scenario, where it is, where it is heading, and how the situation develops.

## Approach

- **Extract the scenario from Prepar3D** using the SimConnect protocol: positions, speed, heading, altitude and vertical speed for AI and player-controlled traffic.
- **Render it in Unreal Engine for HoloLens** as a tabletop battlespace: a terrain grid with contour lines, 3D models for each unit, data labels and flight trails.
- **Interact with your hands**: select units, see relationships between them and move around the scene in mixed reality.

## Why it is interesting

A 2D map hides altitude, and altitude is exactly what matters in an air picture. Putting the scenario on the table in front of you makes vertical separation and geometry obvious, the same idea that drove the [AR target localisation](/projects/vr-ar-sales-tools/) work.
