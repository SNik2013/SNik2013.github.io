---
title: "Proxima Horizon: a generative space-survey game"
short_title: Proxima Horizon
summary: A browser game about surveying the real star systems around Earth. Code, narrative, missions and 282 illustrations were generated with AI tools under my direction.
kind: personal
order: 45
context: Personal project
role: "Product owner and director of AI tools: Claude for code and writing, ChatGPT for images"
status: Playable
play: /play/proxima-horizon/
play_blurb: Command a survey cruiser through the real neighbourhood of the Sun.
topics: [ai, simulation]
stack: [HTML, CSS, JavaScript (no framework), Claude, ChatGPT image generation, Node.js test scripts]
outcomes:
  - "94 authored missions across 72 real star systems"
  - "282 generated illustrations (briefing, success and failure scenes)"
  - "Monte Carlo balance tests for difficulty and campaign length"
image: /assets/img/projects/proxima-horizon.webp
image_alt: "Proxima Horizon title screen: a blue planet above the game title, captain and ship name fields and a Begin the Survey button."
related: [projects/mostly-harmless-commander, projects/orbit-visualizer, ideas/ai-supported-product-management]
links:
  - label: Play it in your browser
    url: /play/proxima-horizon/
---

## What it is

*Proxima Horizon: A Survey Captain's Log* is set in 2163. A new drive has opened the stars near the Sun, and you command one survey cruiser. Each mission is a short story told by a planet: you read the briefing and sensor reports, choose the away team, and live with the result. Fuel, crew condition and the order in which you visit systems shape the campaign.

The destinations are real nearby stars, from Proxima Centauri and Barnard's Star to Tau Ceti, Epsilon Eridani and TRAPPIST-1.

## How it was made

The experiment was to see how far generative tools can carry a content-heavy product when a human directs it:

- **Narrative and code** were written with Claude: mission briefings, sensor reports, outcomes and the game engine itself, in plain HTML, CSS and JavaScript with no framework.
- **Art** was generated with ChatGPT: a briefing, success and failure illustration for each mission, with the prompts kept alongside the mission data.
- **Missions are data.** Each one is a JSON file; a small build script compiles them into the game.
- **Balance is tested, not guessed.** Node scripts check dice fairness and sweep difficulty and fuel parameters to estimate success rates and campaign length before a change ships.

## What I took from it

Generation is cheap; coherence is not. The work shifted from writing content to defining the rules the content must follow, reviewing it quickly and tuning the system with tests. The same pattern shows up in [AI-supported product management](/ideas/ai-supported-product-management/).

Progress is saved only in your own browser (local storage); nothing is sent anywhere.
