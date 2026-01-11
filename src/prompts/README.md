# Prompts Directory

This directory contains markdown-first prompt templates for the content extraction system.

## Format

Each prompt is a markdown file with YAML frontmatter and role markers.

### YAML Frontmatter

```yaml
---
name: unique_prompt_name
model: gpt-4o-2024-08-06
temperature: 0.2
max_tokens: 4096
schema_ref: SchemaName          # Optional: references src/schemas/
description: What this prompt does
version: 1.0.0
---
```

### Required Fields

| Field | Type | Description |
|-------|------|-------------|
| `name` | string | Unique identifier for the prompt |
| `model` | string | OpenAI model (e.g., `gpt-4o-2024-08-06`) |
| `temperature` | number | Response randomness (0-2, lower = more deterministic) |
| `max_tokens` | number | Maximum response length |

### Optional Fields

| Field | Type | Description |
|-------|------|-------------|
| `schema_ref` | string | Reference to Zod schema in `src/schemas/` |
| `description` | string | Human-readable description |
| `version` | string | Semantic version for tracking |

## Role Markers

After the frontmatter, use role markers to define chat messages:

```markdown
system:
You are an expert content analyst...

user:
Analyze this transcript: {{ content }}

assistant:
I'll analyze the content and provide structured output.
```

Each role marker must be on its own line followed by a colon.

## Template Variables

Use Jinja2-style syntax for dynamic content:

```markdown
{{ variable }}                    # Simple variable
{% if condition %}...{% endif %}  # Conditionals
{% for item in items %}...{% endfor %}  # Loops
```

Variables are passed via the `context` parameter when loading prompts.

## Directory Structure

```
src/prompts/
├── extraction/     # Content extraction prompts (user-provided)
├── strategist/     # LinkedIn strategy prompts (user-provided)
└── README.md       # This file
```

## Example Prompt

```markdown
---
name: analyze_content
model: gpt-4o-2024-08-06
temperature: 0.2
max_tokens: 2048
schema_ref: ContentAnalysis
description: Analyze content for key topics and themes
version: 1.0.0
---
system:
You are an expert content analyst. Analyze the provided content and extract key topics, themes, and insights.

user:
Analyze the following content:

{{ content }}

{% if focus_area %}
Focus particularly on: {{ focus_area }}
{% endif %}
```

## Usage

```typescript
import { loadPrompt } from '@/lib/prompts';

const prompt = loadPrompt('src/prompts/extraction/analyze.md', {
  content: transcriptText,
  focus_area: 'marketing insights',
});

// prompt.config - YAML frontmatter
// prompt.messages - Parsed chat messages
// prompt.rawContent - Original markdown body
```
