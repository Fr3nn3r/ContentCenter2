# Phase 2: Prompt System - Research

**Researched:** 2026-01-11
**Domain:** OpenAI SDK TypeScript with structured output (JSON Schema / Zod), markdown-first prompt management
**Confidence:** HIGH

<research_summary>
## Summary

Researched the OpenAI TypeScript SDK for building a markdown-first prompt system with structured output. The standard approach uses the OpenAI SDK directly with `client.chat.completions.parse()` and JSON Schema for structured output (matching Pydantic patterns). For TypeScript, OpenAI provides `zodResponseFormat()` helper that converts Zod schemas to JSON Schema automatically.

Key finding: OpenAI's structured outputs feature guarantees schema adherence when using `response_format: { type: "json_schema", ... }`. The `schema_ref` in prompt frontmatter references schema definitions stored in `src/schemas/`. For the markdown-first prompt pattern from PROMPT_PLAYBOOK.md, build a custom loader using gray-matter (YAML frontmatter parsing) + nunjucks (Jinja-compatible templating).

**Primary recommendation:** Use OpenAI SDK directly with `zodResponseFormat()` for type-safe structured output, Zod schemas that mirror Pydantic patterns (referenced via `schema_ref`), and custom PromptLoader class combining gray-matter + nunjucks for markdown templates.
</research_summary>

<standard_stack>
## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| openai | ^4.x | OpenAI API client | Official SDK, native structured output support |
| zod | ^3.24.0 | Schema validation, type inference | OpenAI recommends for TS (like Pydantic for Python) |
| gray-matter | ^4.0.3 | YAML frontmatter parsing | Battle-tested (Gatsby, Astro, Vite), simple API |
| nunjucks | ^3.2.4 | Jinja2-compatible templating | Direct Jinja2 port, perfect for PROMPT_PLAYBOOK pattern |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| dotenv | ^16.0.0 | Environment variable loading | API key management |
| @types/nunjucks | ^3.2.6 | TypeScript definitions for nunjucks | Type safety |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Zod schemas | Raw JSON Schema | JSON Schema works but lacks TypeScript inference; Zod provides both |
| nunjucks | handlebars | Handlebars is simpler but lacks Jinja2 compatibility needed for PROMPT_PLAYBOOK |
| gray-matter | front-matter | front-matter is smaller but gray-matter has more features, better maintained |

**Installation:**
```bash
npm install openai zod gray-matter nunjucks dotenv
npm install -D @types/nunjucks
```
</standard_stack>

<architecture_patterns>
## Architecture Patterns

### Recommended Project Structure
```
src/
├── lib/
│   ├── openai/                 # OpenAI client setup
│   │   ├── client.ts           # OpenAI client singleton
│   │   └── types.ts            # OpenAI-related types
│   └── prompts/
│       ├── loader.ts           # Markdown prompt loader
│       ├── registry.ts         # Schema registry (resolves schema_ref)
│       └── types.ts            # Prompt-related types
├── prompts/                    # Markdown prompt templates
│   ├── extraction/             # Content extraction prompts (user-provided)
│   └── strategist/             # LinkedIn strategist prompts (user-provided)
├── schemas/                    # Zod schemas for structured output
│   ├── inventory.ts            # Content inventory schema
│   ├── linkedin.ts             # LinkedIn output schemas
│   └── index.ts                # Schema registry export
└── services/
    └── extraction.ts           # High-level extraction service
```

### Pattern 1: OpenAI Client with Structured Output
**What:** Use OpenAI SDK's `chat.completions.parse()` with Zod schemas for guaranteed structured output
**When to use:** Always when expecting structured data from OpenAI
**Example:**
```typescript
// Source: OpenAI Node SDK docs
import OpenAI from 'openai';
import { zodResponseFormat } from 'openai/helpers/zod';
import { z } from 'zod';

const client = new OpenAI();

// Define schema (like Pydantic in Python)
const ContentAtom = z.object({
  type: z.enum(["hook", "quote", "story", "framework"]),
  content: z.string(),
  context: z.string(),
  emotionTag: z.string().optional(),
});

// Use structured output
const completion = await client.chat.completions.parse({
  model: 'gpt-4o-2024-08-06',
  messages: [
    { role: 'system', content: 'You are a content extraction expert.' },
    { role: 'user', content: 'Extract the hook from: ...' },
  ],
  response_format: zodResponseFormat(ContentAtom, 'content_atom'),
});

const result = completion.choices[0]?.message.parsed;
// result is typed as z.infer<typeof ContentAtom>
```

### Pattern 2: Schema Registry (Resolving schema_ref)
**What:** Central registry that maps schema_ref names to Zod schemas
**When to use:** When prompts reference schemas by name in frontmatter
**Example:**
```typescript
// src/schemas/index.ts - Schema registry
import { z } from 'zod';
import { ContentInventory } from './inventory';
import { LinkedInPost } from './linkedin';

// Registry maps schema_ref names to Zod schemas
export const schemaRegistry = {
  ContentInventory,
  LinkedInPost,
  // Add more schemas as needed
} as const;

export type SchemaName = keyof typeof schemaRegistry;

export function getSchema(name: SchemaName) {
  const schema = schemaRegistry[name];
  if (!schema) {
    throw new Error(`Unknown schema_ref: ${name}`);
  }
  return schema;
}
```

### Pattern 3: Markdown-First Prompt Loader
**What:** Custom loader that parses markdown files with YAML frontmatter and Jinja templates
**When to use:** For the PROMPT_PLAYBOOK pattern — single file = config + template
**Example:**
```typescript
// src/lib/prompts/loader.ts
import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import nunjucks from 'nunjucks';
import { getSchema, SchemaName } from '../../schemas';

interface PromptConfig {
  name: string;
  model: string;
  temperature: number;
  max_tokens: number;
  schema_ref?: SchemaName;  // References schema registry
  description?: string;
}

interface ParsedMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface LoadedPrompt {
  config: PromptConfig;
  messages: ParsedMessage[];
  schema: z.ZodSchema | null;
}

const nunjucksEnv = nunjucks.configure({ autoescape: false });

export function loadPrompt(
  templatePath: string,
  context: Record<string, unknown> = {}
): LoadedPrompt {
  const fileContent = fs.readFileSync(templatePath, 'utf-8');
  const { data, content } = matter(fileContent);
  const config = data as PromptConfig;

  // Render Jinja-style variables
  const rendered = nunjucksEnv.renderString(content, context);

  // Parse role markers (system:/user:/assistant:)
  const messages = parseRoleMarkers(rendered);

  // Resolve schema_ref to actual schema
  const schema = config.schema_ref ? getSchema(config.schema_ref) : null;

  return { config, messages, schema };
}

function parseRoleMarkers(content: string): ParsedMessage[] {
  const messages: ParsedMessage[] = [];
  const parts = content.split(/^(system|user|assistant):\s*$/gm);

  for (let i = 1; i < parts.length; i += 2) {
    const role = parts[i] as 'system' | 'user' | 'assistant';
    const text = parts[i + 1]?.trim();
    if (text) {
      messages.push({ role, content: text });
    }
  }

  return messages;
}
```

### Pattern 4: Complete Extraction Flow
**What:** End-to-end flow from prompt template to structured output
**When to use:** Actual extraction operations
**Example:**
```typescript
// src/services/extraction.ts
import OpenAI from 'openai';
import { zodResponseFormat } from 'openai/helpers/zod';
import { loadPrompt } from '../lib/prompts/loader';

const client = new OpenAI();

export async function extractContent(transcript: string) {
  const prompt = loadPrompt('src/prompts/extraction/content_atoms.md', {
    transcript,
  });

  if (!prompt.schema) {
    throw new Error('Extraction prompt must have schema_ref');
  }

  const completion = await client.chat.completions.parse({
    model: prompt.config.model,
    messages: prompt.messages,
    temperature: prompt.config.temperature,
    max_tokens: prompt.config.max_tokens,
    response_format: zodResponseFormat(prompt.schema, prompt.config.name),
  });

  return completion.choices[0]?.message.parsed;
}
```

### Pattern 5: Prompt Template Example
**What:** Example markdown prompt following PROMPT_PLAYBOOK pattern
**When to use:** All prompts in the system
**Example:**
```markdown
---
name: content_extraction
model: gpt-4o-2024-08-06
temperature: 0.1
max_tokens: 4096
schema_ref: ContentInventory
description: Extracts atomized content from transcript chunks
version: 1.0.0
---
system:
You are an expert content analyst specializing in extracting valuable,
reusable content atoms from long-form content.

user:
{% if chunk_context %}
Context: {{ chunk_context }}

{% endif %}
Analyze the following transcript and extract all content atoms:

{{ transcript | truncate(40000) }}
```

### Anti-Patterns to Avoid
- **Hardcoding model names:** Use config/frontmatter, not inline strings
- **Skipping schema validation:** Always use `zodResponseFormat()` for structured data
- **Building prompts with string concatenation:** Use templates with variable injection
- **Defining schemas inline:** Put schemas in `src/schemas/` and reference via `schema_ref`
- **Using raw JSON.parse():** Use OpenAI's `.parse()` method with Zod for type safety
</architecture_patterns>

<dont_hand_roll>
## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| YAML frontmatter parsing | Custom regex parser | gray-matter | Edge cases (multiline, escaping), battle-tested |
| Jinja-style templating | Custom variable replacement | nunjucks | Filters, conditionals, loops, inheritance |
| JSON Schema generation | Manual schema writing | Zod + zodResponseFormat | Type inference + automatic JSON Schema conversion |
| Response parsing | JSON.parse + manual validation | client.chat.completions.parse() | Automatic validation, typed results, error handling |
| Schema registry | Inline schema definitions | Centralized registry file | Single source of truth, easy to update |
| Prompt caching/loading | fs.readFileSync everywhere | Centralized PromptLoader class | Caching, error handling, consistent API |

**Key insight:** OpenAI's SDK provides `zodResponseFormat()` specifically because defining JSON Schema manually is error-prone. Zod gives you TypeScript types AND JSON Schema from a single definition — exactly like Pydantic does for Python.
</dont_hand_roll>

<common_pitfalls>
## Common Pitfalls

### Pitfall 1: Using Wrong Model for Structured Output
**What goes wrong:** API error "Structured outputs not supported for this model"
**Why it happens:** Only specific models support structured output (gpt-4o-2024-08-06 and later)
**How to avoid:** Always use `gpt-4o-2024-08-06` or newer for structured output prompts
**Warning signs:** API errors mentioning response_format

### Pitfall 2: Schema Too Strict / Missing Optional Fields
**What goes wrong:** Parsing fails because model can't always fill all fields
**Why it happens:** Required fields that aren't always extractable from input
**How to avoid:** Use `.optional()` for fields that might not always be present
**Warning signs:** Zod parse errors, especially with varied input content

### Pitfall 3: Missing additionalProperties: false
**What goes wrong:** Model returns extra fields not in schema
**Why it happens:** JSON Schema requires explicit `additionalProperties: false` for strict mode
**How to avoid:** Zod handles this automatically with `zodResponseFormat()`, but verify if using raw JSON Schema
**Warning signs:** Unexpected keys in parsed response

### Pitfall 4: Missing API Keys at Runtime
**What goes wrong:** "OPENAI_API_KEY is not set" errors
**Why it happens:** Environment variables not loaded before client instantiation
**How to avoid:** Load dotenv at app entry point, validate keys exist before creating client
**Warning signs:** Errors only appear when running, not at compile time

### Pitfall 5: Nunjucks Security (User Templates)
**What goes wrong:** Template injection if user content is rendered as template
**Why it happens:** Nunjucks doesn't sandbox execution
**How to avoid:** Only render trusted templates (from src/prompts/), user content goes in context variables only
**Warning signs:** User-provided content appearing in template source, not just context

### Pitfall 6: Template Variable Name Collisions
**What goes wrong:** Template expects `{{ content }}` but code passes `{ text: ... }`
**Why it happens:** No type checking between template variables and calling code
**How to avoid:** Document expected variables in frontmatter, use TypeScript interfaces for context objects
**Warning signs:** Empty or undefined values in rendered prompts

### Pitfall 7: Truncated Responses
**What goes wrong:** `LengthFinishReasonError` - response cut off
**Why it happens:** max_tokens too low for schema complexity
**How to avoid:** Set adequate max_tokens in frontmatter, catch `OpenAI.LengthFinishReasonError`
**Warning signs:** Partial JSON, parsing failures
</common_pitfalls>

<code_examples>
## Code Examples

Verified patterns from official sources:

### OpenAI Client Setup
```typescript
// Source: OpenAI Node SDK
import OpenAI from 'openai';

// Client reads OPENAI_API_KEY from environment automatically
const client = new OpenAI();

// Or explicitly configure
const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});
```

### Zod Schema Definition (Pydantic-style)
```typescript
// Source: OpenAI Node SDK helpers.md
import { z } from 'zod';

// Define schema like Pydantic in Python
const ContentAtom = z.object({
  type: z.enum(['hook', 'quote', 'story', 'framework', 'contrarian']),
  content: z.string(),
  context: z.string(),
  emotionTag: z.string().optional(),
  source_timestamp: z.string().optional(),
});

// Array of atoms
const ContentInventory = z.object({
  atoms: z.array(ContentAtom),
  summary: z.string(),
  total_extracted: z.number(),
});

// Infer TypeScript type from schema
type ContentInventory = z.infer<typeof ContentInventory>;
```

### Structured Output with zodResponseFormat
```typescript
// Source: OpenAI Node SDK helpers.md
import OpenAI from 'openai';
import { zodResponseFormat } from 'openai/helpers/zod';
import { z } from 'zod';

const client = new OpenAI();

const MathResponse = z.object({
  steps: z.array(z.object({
    explanation: z.string(),
    output: z.string(),
  })),
  final_answer: z.string(),
});

const completion = await client.chat.completions.parse({
  model: 'gpt-4o-2024-08-06',
  messages: [
    { role: 'system', content: 'You are a helpful math tutor.' },
    { role: 'user', content: 'solve 8x + 31 = 2' },
  ],
  response_format: zodResponseFormat(MathResponse, 'math_response'),
});

const message = completion.choices[0]?.message;
if (message?.parsed) {
  console.log(message.parsed.steps);        // Type-safe access
  console.log(message.parsed.final_answer); // Type-safe access
}
```

### Error Handling for Structured Output
```typescript
// Source: OpenAI Node SDK
import OpenAI from 'openai';

try {
  const completion = await client.chat.completions.parse({
    model: 'gpt-4o-2024-08-06',
    messages: [...],
    response_format: zodResponseFormat(MySchema, 'my_schema'),
  });

  const message = completion.choices[0]?.message;
  if (message?.refusal) {
    console.log('Model refused:', message.refusal);
  } else if (message?.parsed) {
    // Use typed result
    return message.parsed;
  }
} catch (error) {
  if (error instanceof OpenAI.LengthFinishReasonError) {
    console.error('Response truncated - increase max_tokens');
  } else if (error instanceof OpenAI.ContentFilterFinishReasonError) {
    console.error('Response blocked by content filter');
  }
  throw error;
}
```

### Gray-Matter Frontmatter Parsing
```typescript
// Source: gray-matter npm docs
import matter from 'gray-matter';

const file = matter(`---
name: extraction
model: gpt-4o-2024-08-06
temperature: 0.1
schema_ref: ContentInventory
---
system:
You are an extraction expert.

user:
Extract from: {{ transcript }}
`);

console.log(file.data);    // { name: 'extraction', model: '...', schema_ref: '...' }
console.log(file.content); // The markdown content after frontmatter
```

### Nunjucks Template Rendering
```typescript
// Source: nunjucks docs
import nunjucks from 'nunjucks';

const env = nunjucks.configure({ autoescape: false });

const rendered = nunjucks.renderString(
  'Extract content from: {{ transcript | truncate(5000) }}',
  { transcript: longText }
);
```
</code_examples>

<sota_updates>
## State of the Art (2025-2026)

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| JSON mode (`type: "json_object"`) | Structured outputs (`type: "json_schema"`) | Aug 2024 | Guaranteed schema adherence |
| Manual JSON.parse + validation | `client.chat.completions.parse()` | 2024 | Automatic parsing, type safety |
| Raw JSON Schema definition | `zodResponseFormat()` helper | 2024 | TypeScript types + JSON Schema from one source |
| Any GPT-4 model | gpt-4o-2024-08-06+ only | Aug 2024 | Only newer models support structured output |

**New tools/patterns to consider:**
- **Responses API:** Newer OpenAI API (`client.responses.create()`) with `zodTextFormat()` - consider for future
- **Zod 4:** Recently released with performance improvements (stay on v3 for now, stable)

**Deprecated/outdated:**
- **`response_format: { type: "json_object" }`:** Use `json_schema` type instead for guaranteed structure
- **Manual JSON Schema writing:** Use Zod + zodResponseFormat for TypeScript projects
</sota_updates>

<open_questions>
## Open Questions

Things that couldn't be fully resolved:

1. **Prompt Version Storage Strategy**
   - What we know: Can use file naming (extraction_v1.2.md) or frontmatter metadata
   - What's unclear: Best practice for tracking performance ratings per version
   - Recommendation: Use frontmatter `version` field, store ratings in separate JSON file keyed by prompt name + version

2. **Hot Reload in Development**
   - What we know: nunjucks supports `watch: true` option
   - What's unclear: How this integrates with Vite's HMR for prompt changes
   - Recommendation: Implement manual reload for now, optimize in Phase 7 if needed

3. **Token Counting for Prompts**
   - What we know: OpenAI has tiktoken, but no official JS port
   - What's unclear: Best library for accurate token estimation in TypeScript
   - Recommendation: Use `gpt-tokenizer` npm package or OpenAI's tokenizer API
</open_questions>

<sources>
## Sources

### Primary (HIGH confidence)
- /openai/openai-node (Context7) - OpenAI SDK structured output, zodResponseFormat
- /websites/platform_openai (Context7) - Official structured outputs guide
- https://github.com/jonschlinkert/gray-matter - gray-matter frontmatter parsing
- /mozilla/nunjucks (Context7) - Nunjucks templating API

### Secondary (MEDIUM confidence)
- https://platform.openai.com/docs/guides/structured-outputs - Verified structured output patterns
- OpenAI Node SDK helpers.md - Verified Zod integration

### Tertiary (LOW confidence - needs validation)
- Token counting approaches - Multiple libraries available, needs testing
</sources>

<metadata>
## Metadata

**Research scope:**
- Core technology: OpenAI SDK TypeScript
- Ecosystem: Zod, gray-matter, nunjucks, dotenv
- Patterns: Structured output with zodResponseFormat, schema registry, markdown-first prompts
- Pitfalls: Model compatibility, schema strictness, response truncation

**Confidence breakdown:**
- Standard stack: HIGH - verified with Context7, official docs
- Architecture: HIGH - from official examples + PROMPT_PLAYBOOK requirements
- Pitfalls: HIGH - documented in SDK, verified in docs
- Code examples: HIGH - from Context7/official sources

**Research date:** 2026-01-11
**Valid until:** 2026-02-11 (30 days - OpenAI SDK is stable)
</metadata>

---

*Phase: 02-prompt-system*
*Research completed: 2026-01-11*
*Ready for planning: yes*
