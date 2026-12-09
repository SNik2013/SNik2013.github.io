---
title: "CognitiveLab: 13 cognitive tests for iPad"
short_title: CognitiveLab
summary: A native SwiftUI iPad app implementing 13 classic cognitive-psychology tests (working memory, spatial memory, processing speed, updating and long-term memory), built alongside my MSc in Cognitive Systems.
kind: personal
order: 110
context: MSc side project, open source
role: Designer & developer
topics: [cognitive, ai]
image: /assets/img/projects/cognitive-lab.webp
image_alt: "CognitiveLab card: an iPad showing Corsi spatial memory and digit span tests, with tested abilities listed beside a glowing brain."
stack: [Swift, SwiftUI, iPadOS 16+]
outcomes:
  - "13 standardised tests in one app"
  - "Native iPad and web versions of the same battery"
related: [ideas/cognitive-systems]
links:
  - label: Source on GitHub
    url: https://github.com/SNik2013/CognitiveLabiPad
---

## Why

Cognitive tests are usually scattered across lab software, papers and paper forms. CognitiveLab puts a standard battery in one touch-first app, so the tests can be run consistently and anywhere, and so I can study the memory and attention limits that matter when people supervise automated systems.

## The test battery

| # | Test | Measures |
|---|---|---|
| 1 | Digit Span | Working memory |
| 2 | Corsi Block-Tapping | Spatial memory |
| 3 | Brown–Peterson Task | Forgetting curve |
| 4 | Sternberg Item-Recognition | Item recognition |
| 5 | Letter–Number Sequencing | Sequencing |
| 6 | Serial Reversal Tasks | Executive function |
| 7 | PASAT | Processing speed |
| 8 | Operation Span | Complex span |
| 9 | Reading Span | Complex span |
| 10 | Counting Span | Complex span |
| 11 | Visuospatial Reordering | Spatial memory |
| 12 | N-Back | Updating |
| 13 | Recognition Memory | Long-term memory |

## Build

A native SwiftUI app (iPadOS 16+, Swift 5.7+) organised into models, shared components and one module per test, mirroring a web version of the same 13 tests.
