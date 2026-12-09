---
title: Space dogfight AI with behaviour trees in Unreal Engine
short_title: Space dogfight with behaviour trees
summary: A Star Wars-style space dogfight in Unreal Engine, built to experiment with behaviour trees for AI pilots. The best part turned out to be playing it with my kid.
kind: personal
order: 150
context: Personal experiment
role: Developer
image: /assets/img/projects/xwing-vs-tiefighter.webp
image_alt: "Cockpit-chase view of a fighter with red-striped wings in open space, aiming at a distant enemy fighter near a blue planet."
status: Experiment
topics: [realtime3d, ai]
stack: [Unreal Engine, Behaviour trees]
related: [projects/autonomous-systems]
links:
  - label: Video — playing it with my kid
    url: https://www.youtube.com/watch?v=8rtDeup47qs
---

## What it is

A small Unreal Engine space-combat scene with fighters chasing each other, used as a sandbox for **behaviour trees**: the decision structure many games use for AI characters, with selectors, sequences, conditions and tasks such as pursue, evade and attack.

## Why

Behaviour trees are the hand-authored counterpart of the learned behaviour in my [reinforcement-learning experiments](/projects/autonomous-systems/): predictable and debuggable, but only as good as the rules you write. Building both helps judge where each one fits.

The [video](https://www.youtube.com/watch?v=8rtDeup47qs) (YouTube) shows the most valuable test session: a hilarious round with my kid.
