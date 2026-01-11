# Phase 3: Transcript Ingestion - Research

**Researched:** 2026-01-11
**Domain:** YouTube transcript fetching via RapidAPI, URL parsing, local JSON storage
**Confidence:** HIGH

<research_summary>
## Summary

Researched the ecosystem for fetching YouTube transcripts, parsing video URLs, and storing transcript data locally. The domain is commodity web development with well-established patterns.

Key findings:
1. The specific RapidAPI endpoint (`youtube-transcribe-fastest-youtube-transcriber.p.rapidapi.com`) mentioned in PROJECT.md was **not found** in RapidAPI marketplace. Several alternative transcript APIs exist with similar functionality.
2. YouTube URL parsing is a solved problem with multiple npm packages and well-tested regex patterns.
3. Local JSON storage follows standard Node.js fs/promises patterns with Zod for validation.

**Primary recommendation:** Use the "YouTube Transcripts" API (`rapidapi.com/8v2FWW4H6AmKw89/api/youtube-transcripts`) as primary choice - it has multiple fallback methods, simple GET endpoint, and reasonable pricing. Verify the original endpoint exists before planning, or pivot to the recommended alternative.
</research_summary>

<standard_stack>
## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| youtube-video-id | ^1.x | Extract video ID from URL | TypeScript-native, handles all URL formats, MIT licensed |
| zod | ^3.24 | Response validation | Already in project (Phase 2), type-safe JSON parsing |
| node:fs/promises | built-in | File operations | Native async/await, no dependencies |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| node:path | built-in | Path manipulation | Cross-platform file paths |
| node:crypto | built-in | UUID generation | Unique file names for inventories |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| RapidAPI transcript | youtubei.js | Direct YouTube API, no cost, but uses private InnerTube API (may break) |
| RapidAPI transcript | Supadata.ai | Free tier, but separate provider to manage |
| youtube-video-id | Custom regex | More control, but regex edge cases are tricky |
| fs/promises | fs-json-store | Atomic writes, but adds dependency |

**Installation:**
```bash
npm install youtube-video-id
# RapidAPI requires only fetch - no SDK needed
```
</standard_stack>

<architecture_patterns>
## Architecture Patterns

### Recommended Project Structure
```
src/
├── lib/
│   └── youtube/
│       ├── transcript-client.ts   # RapidAPI client
│       ├── url-parser.ts          # Video ID extraction
│       └── types.ts               # Transcript types
├── services/
│   └── transcript-service.ts      # Orchestration layer
└── storage/
    └── inventory-store.ts         # Local JSON persistence
```

### Pattern 1: Service Layer with Result Types
**What:** Wrap external API calls in a service that returns discriminated union results
**When to use:** All external API integrations
**Example:**
```typescript
// Source: TypeScript best practices for API clients
type TranscriptResult =
  | { success: true; data: Transcript }
  | { success: false; error: TranscriptError };

async function fetchTranscript(videoId: string): Promise<TranscriptResult> {
  try {
    const response = await fetch(url, { headers });
    if (!response.ok) {
      return { success: false, error: { code: response.status, message: response.statusText } };
    }
    const data = await response.json();
    const parsed = TranscriptSchema.safeParse(data);
    if (!parsed.success) {
      return { success: false, error: { code: 'PARSE_ERROR', message: parsed.error.message } };
    }
    return { success: true, data: parsed.data };
  } catch (e) {
    return { success: false, error: { code: 'NETWORK_ERROR', message: e instanceof Error ? e.message : 'Unknown' } };
  }
}
```

### Pattern 2: Zod Schema Validation on API Response
**What:** Validate external API responses at runtime before use
**When to use:** Any external data entering the system
**Example:**
```typescript
// Source: Zod documentation - safeParse pattern
import { z } from 'zod';

const TranscriptSegmentSchema = z.object({
  text: z.string(),
  offset: z.number(),
  duration: z.number(),
});

const TranscriptResponseSchema = z.object({
  content: z.array(TranscriptSegmentSchema),
  lang: z.string().optional(),
});

// Validate response
const result = TranscriptResponseSchema.safeParse(apiResponse);
if (!result.success) {
  console.error('Invalid API response:', result.error.issues);
}
```

### Pattern 3: Atomic JSON File Writes
**What:** Write to temp file, then rename to prevent corruption
**When to use:** Writing important data that shouldn't be lost
**Example:**
```typescript
// Source: Node.js best practices for file writes
import { writeFile, rename } from 'node:fs/promises';
import { join } from 'node:path';

async function saveInventory(id: string, data: ContentInventory): Promise<void> {
  const filePath = join(STORAGE_DIR, `${id}.json`);
  const tempPath = `${filePath}.tmp`;

  await writeFile(tempPath, JSON.stringify(data, null, 2), 'utf-8');
  await rename(tempPath, filePath);
}
```

### Anti-Patterns to Avoid
- **Trusting API responses without validation:** External APIs change; always validate with Zod
- **Throwing in service functions:** Return Result types for explicit error handling
- **Hardcoding API keys:** Use environment variables, never commit secrets
- **Sync file operations:** Use fs/promises for non-blocking I/O
</architecture_patterns>

<dont_hand_roll>
## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| YouTube URL parsing | Custom regex for video IDs | `youtube-video-id` package | Edge cases: shorts, embeds, mobile URLs, timestamped links |
| API response validation | Manual type checks | Zod schemas | Type inference, detailed errors, consistent patterns |
| UUID generation | Custom ID generators | `crypto.randomUUID()` | Built-in, cryptographically secure |
| JSON file storage | Custom serialization | `JSON.stringify/parse` with Zod | Standard, works with validation |

**Key insight:** YouTube URL formats are more varied than expected (shorts, embeds, mobile, timestamped, playlist with video). The `youtube-video-id` package handles all edge cases; custom regex inevitably misses some.
</dont_hand_roll>

<common_pitfalls>
## Common Pitfalls

### Pitfall 1: Not Checking HTTP Status Before Parsing
**What goes wrong:** Code tries to parse error HTML/JSON as success response
**Why it happens:** fetch() doesn't throw on 4xx/5xx status codes
**How to avoid:** Always check `response.ok` before calling `response.json()`
**Warning signs:** "Unexpected token" errors in JSON parsing

### Pitfall 2: Missing Transcripts
**What goes wrong:** API returns empty or null for some videos
**Why it happens:** Not all YouTube videos have transcripts (private, disabled, live, etc.)
**How to avoid:** Handle "no transcript available" as valid business case, not error
**Warning signs:** Blanket error handling that treats missing transcript as failure

### Pitfall 3: Rate Limiting
**What goes wrong:** 429 errors after burst of requests
**Why it happens:** RapidAPI has per-second and monthly limits
**How to avoid:** Check `x-ratelimit-*` headers, implement backoff
**Warning signs:** Intermittent failures in batch operations

### Pitfall 4: API Key Exposure
**What goes wrong:** API key committed to repo or exposed in client
**Why it happens:** Convenience during development
**How to avoid:** Use `.env` files, add to `.gitignore`, load via `process.env`
**Warning signs:** GitHub secret scanning alerts, unexpected API charges

### Pitfall 5: Large Transcript Memory
**What goes wrong:** Memory issues with very long videos (3+ hour podcasts)
**Why it happens:** Loading entire transcript into memory at once
**How to avoid:** For v1, accept the limit; for scale, stream-process chunks
**Warning signs:** High memory usage on long videos
</common_pitfalls>

<code_examples>
## Code Examples

### YouTube Video ID Extraction
```typescript
// Source: youtube-video-id npm package
import YouTubeVideoId from 'youtube-video-id';

// Handles all URL formats
const videoId = YouTubeVideoId('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
// => 'dQw4w9WgXcQ'

// Also handles shorts, embeds, and direct IDs
YouTubeVideoId('https://youtube.com/shorts/abc123');
YouTubeVideoId('https://www.youtube.com/embed/abc123');
YouTubeVideoId('abc123');
```

### RapidAPI Fetch with Proper Error Handling
```typescript
// Source: RapidAPI integration patterns + TypeScript best practices
const RAPIDAPI_HOST = 'youtube-transcripts.p.rapidapi.com';
const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY!;

interface TranscriptSegment {
  text: string;
  offset: number;
  duration: number;
}

async function fetchTranscript(videoId: string): Promise<TranscriptSegment[] | null> {
  const url = `https://${RAPIDAPI_HOST}/youtube/transcript?videoId=${videoId}`;

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'x-rapidapi-host': RAPIDAPI_HOST,
      'x-rapidapi-key': RAPIDAPI_KEY,
    },
  });

  if (response.status === 404) {
    return null; // No transcript available - valid case
  }

  if (!response.ok) {
    throw new Error(`API error: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  return data.content;
}
```

### Local JSON Storage with Validation
```typescript
// Source: Node.js fs/promises + Zod patterns
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { z } from 'zod';

const STORAGE_DIR = './data/inventories';

const InventorySchema = z.object({
  id: z.string(),
  videoId: z.string(),
  title: z.string().optional(),
  transcript: z.string(),
  createdAt: z.string().datetime(),
});

type Inventory = z.infer<typeof InventorySchema>;

async function saveInventory(inventory: Inventory): Promise<void> {
  await mkdir(STORAGE_DIR, { recursive: true });
  const filePath = join(STORAGE_DIR, `${inventory.id}.json`);
  await writeFile(filePath, JSON.stringify(inventory, null, 2), 'utf-8');
}

async function loadInventory(id: string): Promise<Inventory | null> {
  const filePath = join(STORAGE_DIR, `${id}.json`);
  try {
    const content = await readFile(filePath, 'utf-8');
    const parsed = InventorySchema.safeParse(JSON.parse(content));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
```
</code_examples>

<sota_updates>
## State of the Art (2025-2026)

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| youtube-dl libraries | RapidAPI services | 2023+ | More reliable, maintained externally, but costs money |
| Callbacks | async/await with fs/promises | Standard since Node 14 | Cleaner code, native support |
| Manual type guards | Zod runtime validation | 2022+ | Type inference, better DX |

**New tools/patterns to consider:**
- **youtubei.js:** Direct YouTube InnerTube API access (free, but uses private API that may break)
- **Supadata.ai:** Free tier alternative to RapidAPI with good documentation
- **Zod v4:** Significant performance improvements, smaller bundle

**Deprecated/outdated:**
- **fs.readFileSync/writeFileSync:** Use async variants for non-blocking I/O
- **Manual YouTube URL regex:** Package handles edge cases better
</sota_updates>

<open_questions>
## Open Questions

1. **Original API endpoint not found**
   - What we know: `youtube-transcribe-fastest-youtube-transcriber.p.rapidapi.com` not in current RapidAPI marketplace
   - What's unclear: Was this renamed? Is there a specific reason this endpoint was chosen?
   - Recommendation: Verify with user if they have existing API access, or pivot to "YouTube Transcripts" API as documented alternative

2. **Transcript format variations**
   - What we know: Different APIs return slightly different formats (text+offset+duration vs raw text)
   - What's unclear: Exact format from the original intended API
   - Recommendation: Design flexible schema that can normalize different formats
</open_questions>

<sources>
## Sources

### Primary (HIGH confidence)
- [Zod Documentation](/colinhacks/zod) - safeParse, schema validation patterns
- [youtube-video-id GitHub](https://github.com/remarkablemark/youtube-video-id) - URL parsing package
- [Node.js fs Documentation](https://nodejs.org/api/fs.html) - fs/promises API

### Secondary (MEDIUM confidence)
- [RapidAPI YouTube Transcripts](https://rapidapi.com/8v2FWW4H6AmKw89/api/youtube-transcripts) - Alternative API endpoint, verified pricing/limits
- [RapidAPI YouTube Transcript](https://rapidapi.com/thisisgazzar/api/youtube-transcript1) - Another alternative with translate/summarize features
- [Supadata.ai](https://supadata.ai/youtube-transcript-api) - Free alternative API

### Tertiary (LOW confidence - needs validation)
- Original API endpoint `youtube-transcribe-fastest-youtube-transcriber.p.rapidapi.com` - not found in current marketplace, needs user verification
</sources>

<metadata>
## Metadata

**Research scope:**
- Core technology: RapidAPI YouTube transcript fetching
- Ecosystem: youtube-video-id, Zod, fs/promises
- Patterns: Service layer, Result types, atomic writes
- Pitfalls: Rate limiting, missing transcripts, key exposure

**Confidence breakdown:**
- Standard stack: HIGH - well-established npm packages and Node.js APIs
- Architecture: HIGH - standard TypeScript/Node patterns
- Pitfalls: HIGH - common web development issues
- Code examples: HIGH - verified against official documentation

**Research date:** 2026-01-11
**Valid until:** 2026-02-11 (30 days - stable commodity domain)
</metadata>

---

*Phase: 03-transcript-ingestion*
*Research completed: 2026-01-11*
*Ready for planning: yes (pending API endpoint clarification)*
