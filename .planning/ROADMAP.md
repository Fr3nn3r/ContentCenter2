# Roadmap: ContentCenter

## Overview

Build a content extraction system that takes YouTube videos, extracts atomized content inventory via tiered chunking, and generates LinkedIn posts. The journey goes from project foundation through prompt infrastructure, ingestion pipeline, extraction schemas, output schemas, UI, prompt evaluation, and final integration.

## Domain Expertise

None

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

- [x] **Phase 1: Foundation** - Project setup, TypeScript config, Vite/React/Tailwind scaffolding
- [x] **Phase 2: Prompt System** - Markdown-first loader, OpenAI structured output, Zod schemas, versioning
- [x] **Phase 3: Transcript Ingestion** - YouTube URL parsing, RapidAPI integration, transcript storage
- [x] **Phase 4: Content Extraction** - Tier router, inventory schema (Zod), extraction pipeline structure
- [x] **Phase 5: LinkedIn Output** - Strategist schema, strategist prompt, service layer
- [x] **Phase 6: UI Core** - React app shell, video input, inventory browser, post queue with triage
- [ ] **Phase 7: Prompt Evaluation** - Version tracking, performance rating UI, comparison views
- [ ] **Phase 8: Integration & Polish** - End-to-end flow, error handling, UX refinements

## Phase Details

### Phase 1: Foundation
**Goal**: Project scaffolding with TypeScript, Vite, React, Tailwind — ready for development
**Depends on**: Nothing (first phase)
**Research**: Unlikely (established patterns)
**Plans**: 1 plan

Plans:
- [x] 01-01: Vite + React + TypeScript + Tailwind + folder structure

### Phase 2: Prompt System
**Goal**: Markdown-first prompt loader with OpenAI SDK, structured output via Zod (like Pydantic), schema registry
**Depends on**: Phase 1
**Research**: Complete (02-RESEARCH.md)
**Research topics**: OpenAI SDK TypeScript, structured output with Zod, gray-matter + nunjucks
**Plans**: 3 plans

Plans:
- [x] 02-01: Dependencies + OpenAI client setup
- [x] 02-02: Prompt types + markdown loader (gray-matter + nunjucks)
- [x] 02-03: Schema registry + integration utility

### Phase 3: Transcript Ingestion
**Goal**: Fetch YouTube transcripts via RapidAPI, parse and store locally
**Depends on**: Phase 1
**Research**: Complete (03-RESEARCH.md)
**Research topics**: RapidAPI endpoint format, response structure, error handling
**Plans**: 2 plans

Plans:
- [x] 03-01: Types, schemas, and YouTube URL parser
- [x] 03-02: RapidAPI client, storage, and service layer

### Phase 4: Content Extraction
**Goal**: Tier router (< 40K / 40-100K / > 100K), inventory schema with Zod, extraction pipeline hooks (prompts user-provided)
**Depends on**: Phase 2, Phase 3
**Research**: Unlikely (internal schemas, user provides prompts)
**Plans**: 3 plans

Plans:
- [x] 04-01: ContentInventory Zod schema (Pydantic → TypeScript conversion)
- [x] 04-02: Schema registry registration + extraction utilities
- [x] 04-03: Tier router and extraction pipeline structure

### Phase 5: LinkedIn Output
**Goal**: Strategist schema (format matching), Generator schema (post variations), voice layer structure (prompts user-provided)
**Depends on**: Phase 4
**Research**: Unlikely (internal schemas, user provides prompts)
**Plans**: 2 plans

Plans:
- [x] 05-01: LinkedIn Strategy Zod schemas (Pydantic → TypeScript conversion)
- [x] 05-02: Strategist prompt and service layer

### Phase 6: UI Core
**Goal**: React app shell with video input, inventory browser, LinkedIn post preview
**Depends on**: Phase 4, Phase 5
**Research**: Complete (06-RESEARCH.md)
**Plans**: 6 plans

Plans:
- [x] 06-01: UI dependencies and shadcn/ui setup
- [x] 06-02: Storage abstraction layer
- [x] 06-03: App shell with Queue-first navigation
- [x] 06-04: Video input form with pipeline
- [x] 06-05: Post preview
- [x] 06-06: Post Queue with triage workflow

### Phase 7: Prompt Evaluation
**Goal**: Prompt version tracking, performance rating in UI, A/B comparison views
**Depends on**: Phase 6
**Research**: Unlikely (internal feature design)
**Plans**: TBD

### Phase 8: Integration & Polish
**Goal**: End-to-end flow validation, error handling, UX refinements
**Depends on**: Phase 7
**Research**: Unlikely (internal patterns)
**Plans**: TBD

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Foundation | 1/1 | Complete | 2026-01-11 |
| 2. Prompt System | 3/3 | Complete | 2026-01-11 |
| 3. Transcript Ingestion | 2/2 | Complete | 2026-01-11 |
| 4. Content Extraction | 3/3 | Complete | 2026-01-11 |
| 5. LinkedIn Output | 2/2 | Complete | 2026-01-11 |
| 6. UI Core | 6/6 | Complete | 2026-01-11 |
| 7. Prompt Evaluation | 0/TBD | Not started | - |
| 8. Integration & Polish | 0/TBD | Not started | - |
