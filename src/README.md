# Source Directory Structure

ContentCenter follows SOLID principles for extensibility to new input sources and output platforms.

## Directory Layout

```
src/
├── lib/           # Core utilities, LLM abstraction layer
├── services/      # External service integrations (YouTube API, LLM providers)
├── extractors/    # Source-specific content extractors
│                  # YouTube extractor for MVP, extensible to GitHub, conversations
├── generators/    # Platform-specific content generators
│                  # LinkedIn generator for MVP, extensible to X, newsletters
├── prompts/       # Markdown prompt templates with YAML frontmatter
├── schemas/       # Zod schemas for structured LLM output
├── types/         # TypeScript type definitions
├── components/    # React UI components
├── hooks/         # React hooks
└── stores/        # State management
```

## Extensibility

- **New input sources**: Add extractors in `extractors/` implementing the common interface
- **New output platforms**: Add generators in `generators/` implementing the common interface
- **New prompts**: Add markdown files in `prompts/` following the frontmatter pattern

## Data Storage

Local JSON files are stored in `data/` at the project root (outside src/).
