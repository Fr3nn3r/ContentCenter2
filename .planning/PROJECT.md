# ContentCenter

## What This Is

A content extraction system that takes YouTube video links, chunks transcripts using a tiered strategy based on length, and extracts atomized content inventory — platform-agnostic atoms (hooks, quotes, stories, frameworks, contrarian takes) that can be repurposed independently. For MVP, outputs LinkedIn posts via a Strategist + Generator pattern.

## Core Value

**Extraction quality** — the inventory must capture every valuable atom from source transcripts. Garbage in = garbage out; if the inventory is weak, everything downstream suffers.

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] YouTube transcript ingestion via RapidAPI
- [ ] Tiered chunking strategy (Tier 1: single pass < 40K chars, Tier 2: scan + extract 40K-100K, Tier 3: full hierarchical > 100K)
- [ ] Content inventory extraction to normalized schema (hooks, quotes, stories, frameworks, contrarian takes, problems solved, data points, etc.)
- [ ] LinkedIn Strategist (matches inventory atoms to LinkedIn formats)
- [ ] LinkedIn Generator (generates post variations with voice applied)
- [ ] React/Tailwind/Vite UI for workflow management
- [ ] Local JSON file storage for inventories
- [ ] Markdown-first prompt management (YAML frontmatter + Jinja templates)
- [ ] Multi-provider LLM support (Claude, OpenAI, etc.)

### Out of Scope

- Other input sources (GitHub repos, conversations) — v1 is YouTube only, but architecture must support extension
- Other output platforms (X/Twitter, newsletters) — v1 is LinkedIn only, but architecture must support extension
- Custom voice profile setup — use default voice in v1
- Direct LinkedIn API posting — generate drafts for copy/paste only
- Auto-scheduling or queue management — simple review and copy workflow

## Context

### Reference Documents

Key architecture and strategy documents in `scratch/`:
- `INVENTORY.md` — Content atomization architecture, pipeline design, inventory schema, platform formats
- `CHUNKING_STRATEGY.md` — Tiered extraction architecture (Tier 1/2/3), prompt requirements, edge cases
- `PROMPT_PLAYBOOK.md` — Markdown-first prompt management pattern with YAML frontmatter + Jinja

### Pipeline Architecture

```
YouTube Link → Transcript API → Tier Router → Extraction → Content Inventory (JSON)
                                                                    ↓
                                              LinkedIn Strategist → Format Assignment
                                                                    ↓
                                              LinkedIn Generator → Post Variations → UI
```

### Content Inventory Schema (Core Types)

- **Hooks** — Opening lines with emotion tags (curiosity, fear, aspiration, surprise)
- **Quotable One-Liners** — Verbatim quotes with context
- **Stories** — Setup + turning point + lesson
- **Frameworks** — Named processes with 3-5 steps
- **Contrarian Takes** — Conventional belief + counter position + evidence
- **Problems Solved** — Human + technical descriptions
- **Data Points** — Claims with evidence
- **Before/After** — Transformation evidence
- **Lessons Learned** — Wisdom with context
- **Tactical Advice** — Actionable guidance

### LinkedIn Formats (v1)

| Format | Best for |
|--------|----------|
| `contrarian` | Challenging conventional wisdom |
| `story_lesson` | Personal anecdotes with earned wisdom |
| `framework` | Named processes, step-by-step methods |
| `listicle` | Tactics, tools, lessons, stats |
| `observation` | Patterns noticed, empathy-first insights |
| `this_vs_that` | Clear contrasts, before/after |

## Constraints

- **Extensibility**: Architecture must follow SOLID principles — open for extension to new sources (GitHub, conversations) and platforms (X, newsletters) without major refactoring
- **Transcript API**: Using RapidAPI endpoint `youtube-transcribe-fastest-youtube-transcriber.p.rapidapi.com` (API key available)
- **Prompt Management**: All prompts must use Markdown-first pattern (YAML frontmatter for config, Jinja for context injection, role markers for chat messages)
- **LLM Flexibility**: Must support multiple providers (Claude, OpenAI) with ability to switch or mix
- **Storage**: Local JSON files for MVP — one file per video inventory

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Tiered chunking (Tier 1/2/3) | Quality degrades with long inputs; route by length not one-size-fits-all | — Pending |
| Markdown-first prompts | Single source of truth for prompt + config; version-controlled with code | — Pending |
| Normalized inventory in middle | Add platforms without re-extracting; add sources without changing downstream | — Pending |
| Separate Strategist from Generator | Single responsibility; fix one without breaking the other | — Pending |
| React/Tailwind/Vite | Modern, fast UI development with excellent DX | — Pending |
| Local JSON storage | Simple for MVP; can migrate to DB later if needed | — Pending |

---
*Last updated: 2025-01-11 after initialization*
