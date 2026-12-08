---
title: A real-time-strategy command view for first responders
summary: "What if incident coordinators had the top-down, every-unit-visible view of a strategy game, with AR glasses as the command-and-control channel to the field?"
published: 2019-10-19
status: Evolved into project
topics: [product, realtime3d]
related: [projects/emergency-response-ar]
---

## Core idea

Real-time strategy games solved the coordination problem of many units on a map decades ago: a top-down view, every unit visible, no miscommunication, orders sent with a click. Emergency response still runs largely over radio. AR glasses could close that gap: responders send geotagged photos up, a coordinator in a calm control room sends positions and instructions down.

## Why it might matter

- Emergency teams are short-handed at large incidents, and verbal radio reports are slow and often miss location, detail or urgency.
- Decisions made on site are made under stress, at night, in noise. Someone with visual input in a calm environment may make more rational triage decisions, which matters most for the casualties who survive only if they are reached in time.
- The common mantra "people on the ground know best" holds when the only channel is radio. With a visual channel, the balance may shift.

## Unknowns and counterarguments

- Centralising decisions creates a single point of failure and may slow teams that are better informed locally.
- AR hardware has to survive heat, rain, gloves and long shifts; in 2019 it was on the edge of usability.
- Connectivity at disaster sites is exactly what fails first, which is why the proposed architecture used a local 5G cell and edge servers on a mobile command vehicle.
- Procurement for emergency services is slow and relationship-driven.

## What happened

I built a working prototype in 48 hours at a hackathon: see the [AR emergency response project](/projects/emergency-response-ar/). The idea itself was not validated with emergency services.
