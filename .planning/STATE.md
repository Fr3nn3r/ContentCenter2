# Project State

## Project Reference

See: .planning/PROJECT.md (updated 2026-01-11)

**Core value:** Extraction quality — the inventory must capture every valuable atom from source transcripts
**Current focus:** Phase 7 — Prompt Evaluation (Not Started)

## Current Position

Phase: 7 of 8 (Prompt Evaluation)
Plan: 0 of TBD in current phase
Status: Ready to start
Last activity: 2026-01-11 — Completed Phase 6 (06-06-PLAN.md)

Progress: █████████░ 91%

## Performance Metrics

**Velocity:**
- Total plans completed: 16
- Phases completed: 5
- Total execution time: ~2.3 hours

**By Phase:**

| Phase | Plans | Status |
|-------|-------|--------|
| 1. Foundation | 1/1 | Complete |
| 2. Prompt System | 3/3 | Complete |
| 3. Transcript Ingestion | 2/2 | Complete |
| 4. Content Extraction | 3/3 | Complete |
| 5. LinkedIn Output | 2/2 | Complete |
| 6. UI Core | 6/6 | Complete |

## Accumulated Context

### Decisions

Decisions are logged in PROJECT.md Key Decisions table.
Recent decisions affecting current work:

**Phase 1:**
- Tailwind v4 with @tailwindcss/vite plugin
- Standard folder structure (src/lib, src/components, src/prompts, src/schemas)

**Phase 2:**
- OpenAI SDK with structured output (not LangChain)
- Zod schemas for response validation
- gray-matter + nunjucks for markdown prompts
- schema_ref in frontmatter maps to registry
- runStructuredPrompt() as high-level integration utility
- zodResponseFormat converts Zod to JSON Schema for API

**Phase 3:**
- Added 11-char regex validation on top of youtube-video-id library
- TranscriptResult uses Zod discriminated union for type-safe error handling
- Error codes: NOT_FOUND, API_ERROR, PARSE_ERROR, NETWORK_ERROR
- Use original RapidAPI endpoint (youtube-transcribe-fastest-youtube-transcriber.p.rapidapi.com)
- Transform API timestamp tuples to offset/duration milliseconds
- Store transcripts as JSON files in data/transcripts/

**Phase 4:**
- Used z.record() for Dict[str, str] Python types (strongest_arguments, idea_clusters)
- All item types include ExtractionMetadata for traceability
- Used .describe() extensively for OpenAI structured output compatibility
- Temperature 0.3 for extraction prompts (consistent but allows natural variation)
- max_tokens 16384 for large ContentInventory outputs
- Tier thresholds: 40K/100K chars for tier1/tier2/tier3 boundaries
- Only tier1 implemented in Phase 4; tier2/tier3 return TIER_NOT_IMPLEMENTED error
- extractContent() as single entry point for extraction orchestration

**Phase 5:**
- Used z.number().min(1).max(10) for priority_score constraint
- Exported both schema and type for each definition (consistent with Phase 4)
- LinkedInStrategyOutput registered in schemaRegistry for prompt system use
- Temperature 0.3, max_tokens 16384 for strategist prompt (matches extraction)
- runStrategist(inventory) as single entry point for LinkedIn strategy generation
- Module barrel export at src/lib/strategist/ for clean imports

**Phase 6:**
- Added path aliases (@/*) in tsconfig.json and vite.config.ts for cleaner imports
- shadcn/ui with new-york style and slate base color
- Components copied to src/components/ui/ for customization
- cn() utility combines clsx + tailwind-merge for class composition
- IStorage<T, K> generic interface for storage abstraction
- FileStorageAdapter<T> with Zod validation on load
- Pre-configured storage instances in stores.ts
- Queue-first navigation (post queue is the star per CONTEXT.md)
- Zustand store for view state and triage decisions
- React Router v7 with createBrowserRouter
- Pipeline hook pattern: useContentPipeline orchestrates multi-step flow
- strategyStorage persists LinkedInStrategyOutput to data/strategies/
- inventoryStorage persists ContentInventory to data/inventories/
- Collapsible sections for secondary views (InventorySection pattern)
- MemoryStorageAdapter for browser-compatible in-memory storage
- Browser detection in env.ts for graceful degradation without API layer
- PostQueue with triage workflow (approve/reject/maybe) as the star of the UI

### Patterns Established

- Prompts in `src/prompts/` with YAML frontmatter + Jinja templates
- Schemas in `src/schemas/` registered in index.ts
- `runStructuredPrompt()` handles prompt→schema→OpenAI flow
- Environment config via `src/lib/env.ts`
- Result types: { success: true, data } | { success: false, error }
- Barrel exports in `index.ts` for clean imports
- Storage modules in `src/storage/` for file persistence
- Service modules in `src/services/` for orchestration
- Cache-first fetching with optional refresh
- Extraction module at `src/lib/extraction/` with barrel exports
- Strategist module at `src/lib/strategist/` with barrel exports
- Path aliases: `@/*` maps to `./src/*` for cleaner imports
- UI components in `src/components/ui/` (shadcn pattern)
- Storage abstraction: IStorage interface + concrete adapters (FileStorageAdapter)
- Zustand store pattern: useAppStore with selector functions
- Layout pattern: AppShell with Outlet for page routing
- Pages in `src/pages/` with barrel exports
- Custom hooks in `src/hooks/` with barrel exports
- Loading stage labels for user feedback during async operations

### Deferred Issues

None yet.

### Blockers/Concerns

None yet.

## Session Continuity

Last session: 2026-01-11
Stopped at: Completed Phase 6 (06-06-PLAN.md)
Resume file: None
