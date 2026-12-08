---
title: Simulation as a validation instrument for physical AI
summary: "Hypothesis: for systems that act in the physical world, the bottleneck is the feedback loop, not the algorithm, so simulation should be the daily development tool and field tests the calibration step."
status: Exploring
topics: [simulation, ai]
related: [projects/simulation-validation-platform, articles/simulation-validation, projects/autonomous-systems]
---

## Core idea

For hardware-heavy and physical-AI systems the bottleneck is rarely the algorithm. It is the feedback loop. If inputs are coupled to the physical world and cannot be controlled, iteration collapses into waiting.

## What is already supported by evidence

A simulator that modelled only the failure-driving factors (geometry, RF propagation, antenna orientation, timing) was enough to reproduce months of field bugs within days and to cut field tests from one every ~10 days to one every ~2 months. Details are in the [case study](/articles/simulation-validation/). That was one system, in one domain; the general claim is still a hypothesis.

## Open questions

- How to **quantify** simulator fidelity in terms of decisions, not pixels: when is "real enough" actually enough?
- How synthetic data and simulated scenarios should be **weighted against field evidence** when an autonomous system is evaluated.
- How to keep a simulator from becoming a product of its own: scoping, ownership and maintenance economics.

## Next experiment

Use the [hunter–evader agents](/projects/autonomous-systems/) as a testbed: perturb the simulator (sensor noise, latency, dynamics) and measure how much each change moves the learned behaviour.
