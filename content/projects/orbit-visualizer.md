---
title: "Orbit Visualizer: Earth orbits in the browser"
short_title: Orbit Visualizer
summary: An interactive 3D view of satellite orbits around a rotating Earth. Enter Keplerian elements or paste a real TLE, run the clock, and fire thrusters to see how a burn reshapes the orbit.
kind: personal
order: 130
context: Personal experiment, built with Claude
role: Product owner and reviewer; code written with an AI coding assistant
status: Playable
play: /play/orbit-visualizer/
play_blurb: Keplerian elements, real TLEs and thruster burns around a rotating Earth.
topics: [simulation, realtime3d]
stack: [HTML, JavaScript, three.js, Claude]
image: /assets/img/projects/orbit-visualizer.webp
image_alt: "Orbit Visualizer: a control panel with Keplerian element fields next to a 3D Earth with an elliptical orbit, equatorial grid and line of nodes."
related: [projects/proxima-horizon, projects/mostly-harmless-commander]
links:
  - label: Open the visualizer
    url: /play/orbit-visualizer/
---

## What it does

- **Define an orbit** with the six classical elements: semi-major axis, eccentricity, inclination, right ascension of the ascending node (Ω), argument of periapsis (ω) and mean anomaly.
- **Paste a TLE** (two- or three-line element set) to load a real satellite with a time-correct orbit.
- **Run a simulated UTC clock** at adjustable speed. Earth spins once per sidereal day while the orbit and node line stay fixed in inertial space, so you can watch the ground rotate under the ascending node.
- **Show the reference frame**: the vernal-equinox direction, the line of nodes, the Ω arc, the equatorial grid and the polar axis.
- **Manoeuvre**: orient the thrusters prograde, retrograde, radial or normal and hold to fire; the burn reshapes the orbit and the Δv spent is tracked.

## Why I built it

Orbital elements are easy to define and hard to picture. The most common confusion is why Ω is not a fixed longitude on the ground. Seeing the Earth turn underneath a fixed orbit answers that faster than any diagram.

It runs entirely in your browser; three.js and the Earth textures are served from this site.
