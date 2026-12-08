---
title: National lottery transaction & data platform
short_title: Lottery transaction & data platform
summary: Architecture of high-throughput systems handling €50M+ annual volume and 1M+ daily events, with real-time ETL, fraud detection and a data warehouse that cut custom report development by 95%.
kind: professional
order: 30
featured: true
context: State Lottery of Serbia
period: 2005 – 2012
role: Software Architect & Senior Software Engineer (backend and data systems)
status: Completed
topics: [data, product]
stack: [SQL Server, SSIS / SSAS, ETL, Real-time dashboards, B2B integration, Active Directory, ISO 27001]
outcomes:
  - "€50M+ annual transaction volume"
  - "1M+ daily events from thousands of POS terminals"
  - "95% less custom report development"
related: [articles/evolution-of-itsystem, articles/data-handling-anti-patterns]
links:
  - label: How the system evolved (article)
    url: /articles/evolution-of-itsystem/
---

## Context

A regulated, audit-sensitive environment: thousands of point-of-sale terminals streaming transactions, management expecting near-real-time visibility, and no realistic option to pause the system.

## What I designed and built

- High-throughput transaction processing for 1M+ daily events and €50M+ annual volume.
- Real-time ETL pipelines with fraud detection, anomaly detection and regulatory compliance reporting, including streaming analytics for unusual betting patterns.
- A data warehouse and self-service analytics layer (SSIS/SSAS) that reduced custom report development by 95%.
- B2B integration with other lottery operators and payment providers.
- Centralised identity and data-level access control, and contributions to ISO 27001.

## What it taught me

OLTP and OLAP must be separated; near-real-time always costs complexity; self-service analytics without identity and access control turns into chaos. The full story, phase by phase, is in [Evolution of an Information System](/articles/evolution-of-itsystem/).
