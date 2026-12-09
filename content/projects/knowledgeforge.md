---
title: "KnowledgeForge: local, privacy-first knowledge base pipeline"
short_title: KnowledgeForge
summary: An open-source pipeline that turns a folder of documents into a structured knowledge base with a local LLM, with concept and relationship extraction, semantic de-duplication, graph exports and Q&A. No cloud APIs.
kind: personal
order: 40
featured: true
context: Open source
period: "2026"
role: Designer & developer
status: Prototype
topics: [ai, data]
image: /assets/img/projects/knowledgeforge.webp
image_alt: "KnowledgeForge pipeline: PDF, TXT and Markdown files flow through processing and a local LLM into a knowledge graph."
stack: [Python, LM Studio (local LLM), Ollama embeddings (mxbai-embed-large), OpenSearch, SKOS / OWL, GraphML]
outcomes:
  - "Runs fully offline: no API keys, no usage costs"
  - "Exports to Protégé, yEd, Gephi and Cytoscape"
related: [ideas/cognitive-systems]
links:
  - label: Source on GitHub
    url: https://github.com/SNik2013/KnowledgeForge
---

## Why

Most RAG tooling assumes you are happy to send your documents to a hosted model. For confidential material that is a non-starter. KnowledgeForge keeps the entire pipeline on your own machine: PDF, TXT and Markdown in, structured knowledge out.

## Pipeline

The data flows through numbered, resumable stages, and each script's name says which stage it reads and writes:

1. **Chunk:** split raw documents into overlapping chunks.
2. **Extract:** a local LLM served by LM Studio pulls concepts and relationships out of every chunk.
3. **Normalise:** merge duplicates by name.
4. **De-duplicate semantically:** embeddings from Ollama merge concepts above a configurable similarity threshold (0.88–0.95), followed by a verification step.
5. **Export and query:** SKOS (`.ttl`/`.owl`) for Protégé, GraphML for yEd and Gephi, CSV for Cytoscape, plus optional OpenSearch import for vector search and an interactive Q&A mode.

## Design choices

- **Local-first by default.** Tested with a 31B-parameter open model on a single 24 GB GPU (RTX 3090).
- **Stage-per-script pipeline.** Each stage writes to its own folder, so long runs can resume and any stage can be swapped or re-run in isolation.
- **Standard outputs.** Results open in established ontology and graph tools instead of a bespoke viewer.

