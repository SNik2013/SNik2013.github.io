---
title: Simulation-first validation platform for drone systems
short_title: Simulation-first validation platform
summary: An interactive mission workbench that generates synthetic telemetry under configurable RF and antenna conditions. It moved most validation off the airfield and was later sold as a $200K standalone product.
kind: professional
order: 10
featured: true
context: UTX Technologies
period: 2012 – 2018
role: "Product Owner & Senior Software Engineer: identified the bottleneck, designed the workflow, built the tool and drove adoption"
status: Released
topics: [simulation, product, sensing]
stack: [Unity, C#, RF propagation modelling, Synthetic telemetry, Baseline regression testing]
outcomes:
  - "Field tests: from ~1 every 10 days to ~1 every 2 months"
  - "Iteration time: from days to minutes"
  - "$200K revenue as a standalone product"
image: /assets/img/simulation-validation/developer-testing.png
image_alt: "Developer loop: the geolocation component exchanges commands and synthetic telemetry with the interactive mission simulator."
confidential: true
related: [articles/simulation-validation, ideas/sim-to-real-validation, articles/few-lessons-from-failed-startup]
links:
  - label: Full case study
    url: /articles/simulation-validation/
---

## Problem

Validating a drone + sensor system meant real flights. Each iteration waited about ten days for a flight window, failures were multi-factor (mission geometry, RF conditions, antenna orientation, timing) and hard to reproduce, and fixes shipped without fast confidence checks.

## What I built

A map-based **mission workbench**, not a log replayer. Developers set start and target positions, issued the same commands as the real system and received synthetic telemetry generated from position, target geometry, RF propagation assumptions and antenna orientation, with optional noise, latency and drop-outs.

The same scenarios could be saved and replayed against baselines as regression checks, and periodic field tests became simulator-to-reality calibration instead of the primary debugging method.

## Constraints and decisions

- **Model what drives failures, not everything.** Fidelity went into geometry, RF, orientation and timing; visual polish was deliberately kept low.
- **Same interface as hardware.** The component under test could not tell simulator telemetry from the real sensor package, so switching modes needed no code changes.
- **Track sim-to-real deltas explicitly** and treat mismatches as calibration work.
- **Keep the tool narrow.** A simulator can quietly become a second product; scope stayed limited to the inputs the component under test actually consumed.

## Results and limitations

Field tests dropped from about one every ten days to about one every two months, iteration went from days to minutes, and regressions fell because validation became continuous and developer-owned. The platform was later sold as a standalone product.

Passing simulation never certified the physical world: field tests stayed as scheduled verification checkpoints, and modelling assumptions were updated whenever field evidence disagreed.
