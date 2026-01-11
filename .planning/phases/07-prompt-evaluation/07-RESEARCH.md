# Phase 7: Prompt Evaluation - Research

**Researched:** 2026-01-11
**Domain:** LLM prompt evaluation, versioning, A/B testing, performance rating
**Confidence:** HIGH

<research_summary>
## Summary

Researched the LLM prompt evaluation ecosystem for building version tracking, performance rating UI, and A/B comparison views. The standard approach uses lightweight local tooling for development-time evaluation (Promptfoo) combined with optional cloud platforms for production observability (Langfuse, Braintrust).

Key finding: The ecosystem has matured significantly in 2024-2025. Don't hand-roll evaluation infrastructure—existing tools provide assertion libraries, LLM-as-judge patterns, and comparison UIs. However, for a self-contained app like ContentCenter, the heavy platforms (LangSmith, Braintrust) may be overkill. Promptfoo for CLI testing + custom UI for human rating is the sweet spot.

**Primary recommendation:** Implement a lightweight custom evaluation system drawing patterns from Promptfoo (assertion types, YAML config) and Langfuse (human feedback UI components). Store prompt versions and evaluation results in local JSON/SQLite. Use LLM-as-judge for automated scoring where human review is impractical.
</research_summary>

<standard_stack>
## Standard Stack

### Core (Development/Testing)
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| promptfoo | 0.103+ | CLI eval framework | Open source, local-first, comprehensive assertions |
| - | - | Custom UI components | More control than platform lock-in |

### Supporting (If Scaling)
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| langfuse | 2.x | OSS observability | If needing production tracing, team collaboration |
| braintrust | - | Cloud eval platform | If needing hosted experiments, CI/CD integration |
| langsmith | - | LangChain platform | If already using LangChain ecosystem |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Custom version tracking | Braintrust prompt registry | Vendor lock-in vs. control |
| Custom rating UI | Langfuse annotations | Platform dependency vs. ownership |
| Local storage | Postgres/cloud DB | Complexity vs. simplicity for MVP |

### For ContentCenter Specifically
Given the project's self-contained nature and existing patterns (local file storage, Zod schemas), the recommended approach:

```bash
# No additional npm dependencies needed for basic implementation
# The patterns are more important than the libraries

# If wanting automated eval in CI:
npm install -D promptfoo
```

The value is in the **patterns**, not necessarily the tools.
</standard_stack>

<architecture_patterns>
## Architecture Patterns

### Recommended Project Structure
```
src/
├── lib/
│   └── evaluation/
│       ├── types.ts           # PromptVersion, EvalResult, Score schemas
│       ├── version-store.ts   # Version CRUD, immutable storage
│       ├── eval-runner.ts     # Run evaluations, collect metrics
│       └── comparator.ts      # A/B comparison utilities
├── components/
│   └── evaluation/
│       ├── PromptVersionList.tsx    # Version browser
│       ├── ComparisonView.tsx       # Side-by-side comparison
│       ├── RatingWidget.tsx         # Thumbs up/down, 1-5 stars
│       └── MetricsDashboard.tsx     # Aggregate scores display
└── data/
    └── evaluations/
        ├── versions/          # Immutable prompt version snapshots
        └── results/           # Evaluation results linked to versions
```

### Pattern 1: Immutable Prompt Versioning
**What:** Once a prompt version is created, it's never modified. Changes create new versions.
**When to use:** Always—this is the foundation of reliable evaluation.
**Example:**
```typescript
// Source: Braintrust docs + industry best practice
interface PromptVersion {
  id: string;                    // UUID or hash
  promptSlug: string;            // e.g., "tier1-extraction"
  version: string;               // Semantic version: "1.2.0"
  content: string;               // The actual prompt template
  metadata: {
    model: string;               // "gpt-4o"
    temperature: number;
    maxTokens: number;
  };
  createdAt: string;             // ISO timestamp
  parentVersion?: string;        // For lineage tracking
  changelog?: string;            // What changed
}

// Storage: JSON files, one per version
// data/evaluations/versions/tier1-extraction/v1.2.0.json
```

### Pattern 2: Evaluation Result Linking
**What:** Every evaluation result links back to exact prompt version + input data
**When to use:** For any evaluation that needs to be reproducible
**Example:**
```typescript
interface EvaluationResult {
  id: string;
  promptVersionId: string;       // Links to immutable version
  inputHash: string;             // Hash of input data (transcript)
  output: unknown;               // The generated output
  scores: Score[];               // All scores for this output
  metrics: {
    latencyMs: number;
    tokenCount: number;
    cost?: number;
  };
  createdAt: string;
}

interface Score {
  name: string;                  // "accuracy", "completeness", "user_rating"
  value: number;                 // 0-1 normalized
  type: "automated" | "human";
  evaluator?: string;            // "llm-judge" or "user:fbrun"
  comment?: string;
}
```

### Pattern 3: LLM-as-Judge for Automated Scoring
**What:** Use a stronger model to evaluate outputs from the model under test
**When to use:** When human review doesn't scale
**Example:**
```typescript
// Source: Promptfoo llm-rubric pattern
const JUDGE_PROMPT = `
You are evaluating the quality of content extraction from a transcript.

Original transcript excerpt:
{{context}}

Extraction output:
{{output}}

Evaluate on these dimensions (0.0 to 1.0):
1. Completeness: Are all key insights captured?
2. Accuracy: Are the extracted items faithful to the source?
3. Clarity: Is the output well-structured and clear?

Respond with JSON: {"completeness": X, "accuracy": X, "clarity": X, "reasoning": "..."}
`;

async function runLlmJudge(
  context: string,
  output: unknown
): Promise<{ completeness: number; accuracy: number; clarity: number }> {
  // Use GPT-4 as judge for outputs from GPT-4o-mini extraction
  const response = await openai.chat.completions.create({
    model: "gpt-4",
    messages: [{ role: "user", content: renderTemplate(JUDGE_PROMPT, { context, output }) }],
    response_format: { type: "json_object" }
  });
  return JSON.parse(response.choices[0].message.content);
}
```

### Pattern 4: A/B Comparison View
**What:** Side-by-side display of two prompt versions on same input
**When to use:** Deciding between prompt changes
**Example:**
```typescript
interface Comparison {
  inputId: string;               // Same input for both
  versionA: {
    versionId: string;
    output: unknown;
    scores: Score[];
  };
  versionB: {
    versionId: string;
    output: unknown;
    scores: Score[];
  };
  humanPreference?: "A" | "B" | "tie";
  notes?: string;
}

// UI shows outputs side-by-side, highlights differences
// Human clicks preference, optionally adds notes
```

### Pattern 5: Human Rating Widget
**What:** Simple UI component for collecting human feedback
**When to use:** For subjective quality assessment
**Example:**
```tsx
// Source: Langfuse user feedback pattern
interface RatingWidgetProps {
  evaluationId: string;
  onRate: (score: number, comment?: string) => void;
}

function RatingWidget({ evaluationId, onRate }: RatingWidgetProps) {
  return (
    <div className="flex gap-2">
      <button onClick={() => onRate(1)}>
        <ThumbsUp className="h-5 w-5" />
      </button>
      <button onClick={() => onRate(0)}>
        <ThumbsDown className="h-5 w-5" />
      </button>
    </div>
  );
}

// Or 5-star rating for more granularity
function StarRating({ onRate }: { onRate: (score: number) => void }) {
  const [hover, setHover] = useState(0);
  const [rating, setRating] = useState(0);

  return (
    <div className="flex">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          filled={star <= (hover || rating)}
          onMouseEnter={() => setHover(star)}
          onMouseLeave={() => setHover(0)}
          onClick={() => { setRating(star); onRate(star / 5); }}
        />
      ))}
    </div>
  );
}
```

### Anti-Patterns to Avoid
- **Mutable versions:** Never update an existing version—always create new
- **Missing linkage:** Always link results to exact version + input
- **Single metric obsession:** Use multiple dimensions, not just one score
- **No baseline:** Always compare against a known-good version, not just "better than nothing"
- **Cherry-picked tests:** Use representative datasets, not hand-selected examples
</architecture_patterns>

<dont_hand_roll>
## Don't Hand-Roll

Problems that look simple but have existing solutions:

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Assertion types | Custom string matching | Promptfoo patterns | 20+ assertion types, edge cases handled |
| LLM-as-judge prompts | Ad-hoc judge prompts | Established rubrics | G-Eval, factuality patterns are research-backed |
| Diff visualization | Custom text diff | React-diff-viewer | Edge cases, performance, UX polish |
| Version hashing | Custom hash function | crypto.createHash('sha256') | Collision resistance, consistency |
| Statistical significance | Manual p-value calc | scipy.stats or online calculators | Easy to get wrong, misleading results |

**Key insight:** The evaluation patterns (assertion types, judge prompts, comparison workflows) are more valuable than any specific library. Promptfoo's YAML config structure is excellent reference—even if you don't use the tool, copy the patterns:

```yaml
# Assertion types to support (from Promptfoo)
# These are the ones most useful for content extraction:

- type: contains          # Output contains exact string
- type: similar           # Semantic similarity threshold
- type: llm-rubric        # LLM-as-judge with custom rubric
- type: factuality        # Does output match reference facts
- type: answer-relevance  # Is output relevant to input
- type: cost              # Token/cost threshold
- type: latency           # Response time threshold
```
</dont_hand_roll>

<common_pitfalls>
## Common Pitfalls

### Pitfall 1: Modifying Existing Versions
**What goes wrong:** Edit a prompt, re-run eval, scores seem "wrong"—actually comparing apples to oranges
**Why it happens:** Natural inclination to iterate in place
**How to avoid:** Immutable versions by design. Every save creates new version.
**Warning signs:** "I swear this scored higher yesterday"

### Pitfall 2: Cherry-Picked Test Data
**What goes wrong:** Prompt looks great in testing, fails in production
**Why it happens:** Unconscious bias toward examples that work
**How to avoid:** Use real production data samples, include edge cases explicitly
**Warning signs:** 100% pass rate, no failures ever

### Pitfall 3: Model Drift Breaking Comparisons
**What goes wrong:** A/B test becomes invalid because underlying model changed
**Why it happens:** OpenAI/Anthropic update model weights behind same API
**How to avoid:** Log model version/snapshot, re-baseline periodically
**Warning signs:** Control group performance shifts mid-test

### Pitfall 4: Single Metric Optimization
**What goes wrong:** Optimize for accuracy, quality tanks. Optimize for quality, cost explodes.
**Why it happens:** Goodhart's Law—measure becomes target
**How to avoid:** Track multiple metrics, define acceptable ranges for each
**Warning signs:** One metric at 100%, users complaining

### Pitfall 5: No Statistical Significance
**What goes wrong:** "Version B is better!" based on 5 samples
**Why it happens:** Impatience, LLM outputs are high-variance
**How to avoid:** 20-50 samples minimum, check variance before concluding
**Warning signs:** Results flip when you add more data

### Pitfall 6: Evaluating Model vs. Evaluating Product
**What goes wrong:** Prompt works in isolation, fails in full pipeline
**Why it happens:** Testing prompts alone without context of full system
**How to avoid:** End-to-end testing with real inputs (transcripts), measure final output
**Warning signs:** Unit tests pass, integration fails
</common_pitfalls>

<code_examples>
## Code Examples

Verified patterns from official sources:

### Prompt Version Storage Schema (Zod)
```typescript
// Source: Patterns from Braintrust/Langfuse adapted for local storage
import { z } from "zod";

export const PromptVersionSchema = z.object({
  id: z.string().uuid(),
  slug: z.string().regex(/^[a-z0-9-]+$/), // e.g., "tier1-extraction"
  version: z.string().regex(/^\d+\.\d+\.\d+$/), // Semantic versioning
  content: z.string(),
  schema_ref: z.string().optional(), // Links to Zod schema in registry
  metadata: z.object({
    model: z.string(),
    temperature: z.number(),
    max_tokens: z.number(),
  }),
  parent_version_id: z.string().uuid().optional(),
  changelog: z.string().optional(),
  created_at: z.string().datetime(),
});

export type PromptVersion = z.infer<typeof PromptVersionSchema>;
```

### Evaluation Result Schema (Zod)
```typescript
// Source: Patterns from Promptfoo/Langfuse
export const ScoreSchema = z.object({
  name: z.string(),
  value: z.number().min(0).max(1),
  type: z.enum(["automated", "human"]),
  evaluator: z.string().optional(),
  comment: z.string().optional(),
  created_at: z.string().datetime(),
});

export const EvaluationResultSchema = z.object({
  id: z.string().uuid(),
  prompt_version_id: z.string().uuid(),
  input_id: z.string(), // Reference to transcript/input
  input_hash: z.string(), // SHA256 for deduplication
  output: z.unknown(),
  scores: z.array(ScoreSchema),
  metrics: z.object({
    latency_ms: z.number(),
    prompt_tokens: z.number(),
    completion_tokens: z.number(),
    total_tokens: z.number(),
    cost_usd: z.number().optional(),
  }),
  created_at: z.string().datetime(),
});

export type EvaluationResult = z.infer<typeof EvaluationResultSchema>;
```

### LLM-as-Judge Utility
```typescript
// Source: Promptfoo llm-rubric pattern + G-Eval
import OpenAI from "openai";

interface JudgeResult {
  pass: boolean;
  score: number;
  reasoning: string;
}

export async function runLlmJudge(
  openai: OpenAI,
  rubric: string,
  output: string,
  context?: string
): Promise<JudgeResult> {
  const systemPrompt = `You are an expert evaluator.
Evaluate the output against the given rubric.
Respond with JSON: {"pass": boolean, "score": 0.0-1.0, "reasoning": "brief explanation"}`;

  const userPrompt = context
    ? `Context:\n${context}\n\nOutput to evaluate:\n${output}\n\nRubric:\n${rubric}`
    : `Output to evaluate:\n${output}\n\nRubric:\n${rubric}`;

  const response = await openai.chat.completions.create({
    model: "gpt-4o", // Use strong model as judge
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    response_format: { type: "json_object" },
    temperature: 0, // Deterministic judging
  });

  return JSON.parse(response.choices[0].message.content!) as JudgeResult;
}
```

### Version Comparison Utility
```typescript
// Source: Braintrust comparison patterns
export interface VersionComparison {
  inputId: string;
  versionA: { id: string; output: unknown; scores: Score[] };
  versionB: { id: string; output: unknown; scores: Score[] };
  metrics: {
    scoreDeltas: Record<string, number>; // versionB - versionA
    winner: "A" | "B" | "tie";
  };
}

export function compareVersions(
  resultsA: EvaluationResult[],
  resultsB: EvaluationResult[]
): VersionComparison[] {
  // Match by input_hash for fair comparison
  const mapA = new Map(resultsA.map((r) => [r.input_hash, r]));
  const comparisons: VersionComparison[] = [];

  for (const resultB of resultsB) {
    const resultA = mapA.get(resultB.input_hash);
    if (!resultA) continue;

    const scoreDeltas: Record<string, number> = {};
    for (const scoreB of resultB.scores) {
      const scoreA = resultA.scores.find((s) => s.name === scoreB.name);
      if (scoreA) {
        scoreDeltas[scoreB.name] = scoreB.value - scoreA.value;
      }
    }

    const avgDelta =
      Object.values(scoreDeltas).reduce((a, b) => a + b, 0) /
      Object.keys(scoreDeltas).length;

    comparisons.push({
      inputId: resultB.input_id,
      versionA: {
        id: resultA.prompt_version_id,
        output: resultA.output,
        scores: resultA.scores,
      },
      versionB: {
        id: resultB.prompt_version_id,
        output: resultB.output,
        scores: resultB.scores,
      },
      metrics: {
        scoreDeltas,
        winner: avgDelta > 0.05 ? "B" : avgDelta < -0.05 ? "A" : "tie",
      },
    });
  }

  return comparisons;
}
```
</code_examples>

<sota_updates>
## State of the Art (2024-2025)

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Manual prompt tweaking | Systematic A/B testing | 2024 | Data-driven decisions, reproducible results |
| BLEU/ROUGE metrics | LLM-as-judge | 2024 | Better alignment with human judgment (85% vs 81%) |
| Hardcoded prompts | Prompt registries | 2024 | Hot-swap without redeploy, version control |
| Single "accuracy" metric | Multi-dimensional scoring | 2024-2025 | Avoids Goodhart's Law, balanced optimization |
| Ad-hoc testing | CI/CD eval pipelines | 2025 | Regression prevention, automated gates |

**New tools/patterns to consider:**
- **Promptfoo GitHub Action:** Auto-evaluate prompt changes in PRs
- **Shadow testing:** Run new prompts in parallel, log but don't serve, evaluate async
- **Continuous versioning:** Auto-save every prompt edit (like Lilypad)
- **Pairwise evaluation:** Have LLM pick winner between two outputs (better than absolute scoring)

**Deprecated/outdated:**
- **Manual eval spreadsheets:** Replaced by structured eval platforms
- **Single annotator:** Use multiple humans or LLM+human for reliability
- **Vibes-based iteration:** "This feels better" → measure it
</sota_updates>

<open_questions>
## Open Questions

Things that couldn't be fully resolved:

1. **Local vs. cloud storage for eval data**
   - What we know: Local JSON files work for MVP, platforms provide collaboration
   - What's unclear: At what scale does local storage become painful?
   - Recommendation: Start with local JSON files (consistent with Phase 3 transcript storage pattern), migrate to SQLite if needed, cloud only if team collaboration required

2. **Human rating granularity**
   - What we know: Binary (thumbs up/down) is easiest, 5-star allows nuance
   - What's unclear: Which drives better prompt improvements for content extraction?
   - Recommendation: Start with binary + optional comment, add stars if binary proves too coarse

3. **Automated vs. human eval ratio**
   - What we know: LLM-as-judge scales, humans catch subtlety
   - What's unclear: What percentage of evals should be human for content extraction?
   - Recommendation: 80% automated (LLM-judge for completeness, accuracy), 20% human spot-check (weekly sample review)
</open_questions>

<sources>
## Sources

### Primary (HIGH confidence)
- `/promptfoo/promptfoo` via Context7 - assertion types, config patterns, CI/CD integration
- `/websites/braintrust_dev` via Context7 - versioning API, experiment patterns
- `/websites/langchain_langsmith` via Context7 - evaluation framework, pairwise comparison
- `/llmstxt/langfuse_llms_txt` via Context7 - human feedback UI patterns

### Secondary (MEDIUM confidence)
- [Braintrust A/B Testing Guide](https://www.braintrust.dev/articles/ab-testing-llm-prompts) - practical workflow verified
- [Langfuse A/B Testing Docs](https://langfuse.com/docs/prompt-management/features/a-b-testing) - implementation patterns
- [Confident AI LLM Evaluation Guide](https://www.confident-ai.com/blog/llm-evaluation-metrics-everything-you-need-for-llm-evaluation) - metrics overview
- [Prompt Versioning Best Practices](https://latitude-blog.ghost.io/blog/prompt-versioning-best-practices/) - semantic versioning, rollback

### Tertiary (LOW confidence - needs validation)
- Specific token costs and latency thresholds - vary by model/provider, will need calibration
- "85% LLM-judge alignment with humans" - cited in multiple sources but single original study
</sources>

<metadata>
## Metadata

**Research scope:**
- Core technology: LLM evaluation frameworks (Promptfoo, Braintrust, LangSmith, Langfuse)
- Ecosystem: Assertion libraries, LLM-as-judge, human feedback collection
- Patterns: Immutable versioning, A/B comparison, multi-metric scoring
- Pitfalls: Version mutation, cherry-picking, model drift, single-metric optimization

**Confidence breakdown:**
- Standard stack: HIGH - multiple authoritative sources agree
- Architecture: HIGH - patterns consistent across all major platforms
- Pitfalls: HIGH - documented extensively, real production lessons
- Code examples: HIGH - adapted from official docs, verified patterns

**Research date:** 2026-01-11
**Valid until:** 2026-02-11 (30 days - eval ecosystem evolving but patterns stable)
</metadata>

---

*Phase: 07-prompt-evaluation*
*Research completed: 2026-01-11*
*Ready for planning: yes*
