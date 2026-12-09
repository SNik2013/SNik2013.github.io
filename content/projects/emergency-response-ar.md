---
title: "Emergency response command view with AR glasses: a 48-hour hackathon build"
short_title: AR emergency response (hackathon)
summary: A web command centre and Vuzix AR-glasses app that let a control room see field photos on a live map and send positions and instructions back to responders, built solo in 48 hours at a Deutsche Telekom hackathon in Berlin.
kind: personal
order: 85
context: Deutsche Telekom hackathon, Berlin
period: "2019"
role: "Solo: concept, implementation, testing and presentation in 48 hours, before LLM coding tools existed"
status: Prototype
image: /assets/img/projects/emergency-response-ar.webp
image_alt: "Command centre map at night with responder markers and an open pin showing a timestamped photo taken from the AR glasses in a courtyard."
topics: [realtime3d, product, sensing]
stack: [Vuzix AR glasses (Android), Web command centre with map, Cloud backend on Azure, 4G mobile link]
outcomes:
  - "Working end-to-end demo in 48 hours"
  - "Photos from the glasses appear geolocated on the command map"
  - "Messages and target positions pushed from the map to the glasses"
related: [ideas/rts-command-view-for-first-responders]
---

## Problem

At a large incident (a multi-vehicle highway collision, an earthquake, a fire) emergency teams are short of people, and coordination runs over radio with a limited number of channels. Reports are slow and verbal, and often miss exactly what is needed to act: where, who, how urgent. Teams coordinate peer to peer, and decisions are made under stress, at night, in the rain, with people screaming nearby. Triage depends on getting help to the casualties who will survive only if they are reached in time.

## The idea

Real-time strategy games solved this view decades ago: a top-down map, every unit visible, orders sent with a click. AR glasses can be the command-and-control channel that makes it real. A responder moves between points of interest taking pictures; a coordinator in a calm control room sees them on the map and directs teams where to go and what to do.

## What I built in 48 hours

- A **web-based command centre** with a live map, one layer per service (fire, medical, police) and actions to message and locate field units.
- A **Vuzix AR-glasses app** that shows incoming text and target coordinates to the wearer and sends photos back, each one geotagged and time-stamped on the map.
- A **cloud backend** connecting the two over the glasses' 4G link.

The demo walked through a staged scenario: a photo arrives from the glasses, the coordinator spots the problem on the map, and sends a message and a position back to the responder.

## Proposed production architecture

The hackathon version needed an internet connection. For real deployments I proposed an offline variant integrated into mobile command vehicles: a local 5G base station on the vehicle, edge servers for backend and front end, glasses with 5G modems and custom SIMs as the command-and-control channel, and a mesh network to extend range where needed.

## Limitations

A 48-hour demo, not a fielded system: it depended on an internet connection, and the market sizing in the pitch came from public analyst reports rather than customer research.
