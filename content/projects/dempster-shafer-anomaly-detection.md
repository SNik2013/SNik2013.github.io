---
title: Anomaly detection built on Dempster–Shafer theory
short_title: Dempster–Shafer anomaly detection
summary: "Anomaly detection that combines evidence from several sources with Dempster–Shafer theory, so the system can say how much it believes, how much it doubts and where its sources disagree."
kind: professional
order: 15
published: 2026-09-01
period: September 2026
status: Prototype
topics: [ai, data]
stack: [Dempster–Shafer theory, Evidence fusion, Anomaly detection]
related: [projects/rf-anomaly-detection]
---

## Problem

Anomaly detectors usually return a single score. When the inputs are incomplete or contradict each other, that score hides the difference between "this is normal" and "there is not enough evidence to tell", which is exactly what the person acting on the alert needs to know.

## Approach

- Treated each detector or data source as a separate body of evidence and assigned belief to hypotheses such as *normal*, *anomalous* and *unknown*.
- Combined the evidence with Dempster's rule, keeping uncommitted belief as explicit uncertainty instead of forcing it into a probability.
- Reported belief, plausibility and the conflict between sources alongside each alert, so a reviewer can see why something was flagged and how firmly.

## Why it matters

When people and AI share a decision, the system has to show what it does not know as well as what it concludes. Dempster–Shafer theory makes that uncertainty part of the output rather than something lost along the way.
