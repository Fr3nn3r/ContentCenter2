import { z } from 'zod';

/**
 * LinkedIn Strategist Output Schemas
 *
 * Converted from Python Pydantic schema (scratch/strategist_schemas.py) to TypeScript Zod.
 * Defines the post queue structure that the strategist produces.
 * Heavy emphasis on hook selection and quality.
 */

// =============================================================================
// ENUMS
// =============================================================================

export const LinkedInFormat = z.enum([
  'contrarian',      // Challenges conventional wisdom
  'story_lesson',    // Personal narrative with earned insight
  'framework',       // Named process, step-by-step method
  'listicle',        // Grouped items (tactics, lessons, stats)
  'observation',     // Pattern/insight without requiring opposition
  'this_vs_that',    // Clear contrast, before/after
]).describe('LinkedIn post formats');

export type LinkedInFormat = z.infer<typeof LinkedInFormat>;

export const HookSource = z.enum([
  'hooks',           // Explicit hook extraction
  'quotable_line',   // Punchy quote repurposed
  'story_opening',   // Story setup as hook
  'position_claim',  // Bold claim from position
  'question',        // Question from inventory
  'data_point',      // Surprising stat
  'distinction',     // "X is not Y" opener
  'synthesized',     // Strategist-created from item content
]).describe('Where the hook came from in the inventory');

export type HookSource = z.infer<typeof HookSource>;

export const HookStyle = z.enum([
  'bold_claim',      // "X is broken."
  'question',        // "Why do most startups fail at hiring?"
  'story_open',      // "Three years ago, I made a $2M mistake."
  'pain_callout',    // "You're losing deals and don't know why."
  'counterintuitive', // "The best founders don't fundraise."
  'data_lead',       // "73% of Series A companies fail within 2 years."
  'pattern',         // "I've seen this mistake 100 times."
  'confession',      // "I used to believe X. I was wrong."
]).describe('Hook approach/style');

export type HookStyle = z.infer<typeof HookStyle>;

export const PostStrength = z.enum([
  'high',   // Strong standalone, good hook, clear value
  'medium', // Viable but has weaknesses
  'low',    // Weak, likely skip
]).describe('Overall post viability');

export type PostStrength = z.infer<typeof PostStrength>;

export const DropReason = z.enum([
  'too_abstract',
  'no_evidence',
  'no_hook_angle',
  'too_generic',
  'needs_prerequisite',
  'no_clear_stakes',
  'redundant',  // Covered by another post
  'thin',       // Just not enough there
]).describe('Why an item did not make the queue');

export type DropReason = z.infer<typeof DropReason>;

// =============================================================================
// HOOK SCHEMAS
// =============================================================================

export const HookOption = z.object({
  hook_text: z.string().describe('The actual hook text (verbatim or synthesized)'),
  hook_style: HookStyle.describe('Hook approach/style'),
  source: HookSource.describe('Where the hook came from in the inventory'),
  source_ref: z.string().describe("Reference to inventory item (e.g., 'hooks[2]', 'quotable_lines[0]')"),
  is_verbatim: z.boolean().describe('True if hook_text is verbatim from source, False if adapted'),
  strength: PostStrength.describe('Hook strength rating'),
  strength_rationale: z.string().describe('Why this hook is rated this strength'),
  emotion_triggered: z.string().describe('Primary emotion: curiosity, surprise, recognition, fear, aspiration'),
  why_it_works: z.string().describe('Explanation of why this hook works'),
}).describe('A potential hook for a post');

export type HookOption = z.infer<typeof HookOption>;

export const HookRecommendation = z.object({
  primary: HookOption.describe('Recommended hook'),
  alternatives: z.array(HookOption).default([]).describe('Other viable hooks (max 2)'),
  hook_notes: z.string().nullable().optional().describe('Any notes on hook selection or adaptation needed'),
}).describe('Hook recommendation for a specific post');

export type HookRecommendation = z.infer<typeof HookRecommendation>;

// =============================================================================
// POST QUEUE SCHEMAS
// =============================================================================

export const ItemReference = z.object({
  ref: z.string().describe("Reference to inventory item (e.g., 'stories[0]', 'positions[2]')"),
  role: z.string().describe("How this item is used: 'primary', 'supporting', 'evidence', 'example'"),
}).describe('Reference to an inventory item');

export type ItemReference = z.infer<typeof ItemReference>;

export const PostQueueItem = z.object({
  post_id: z.string().describe('Unique ID for this post'),
  format: LinkedInFormat.describe('LinkedIn post format'),
  format_rationale: z.string().describe('Why this format was chosen'),
  primary_item: ItemReference.describe('Main inventory item driving this post'),
  supporting_items: z.array(ItemReference).default([]).describe('Additional items combined into this post'),
  hook: HookRecommendation.describe('Hook recommendation (heavy emphasis)'),
  post_premise: z.string().describe('One sentence: what is this post about?'),
  post_payoff: z.string().describe('One sentence: what does the reader get?'),
  strength: PostStrength.describe('Quality assessment'),
  strength_rationale: z.string().describe('Why this post is rated this strength'),
  weaknesses: z.array(z.string()).default([]).describe('Any weaknesses the generator should address'),
  priority_score: z.number().min(1).max(10).describe('1-10, higher is more promising'),
  priority_rationale: z.string().describe('Why this priority score'),
}).describe('A single post in the queue');

export type PostQueueItem = z.infer<typeof PostQueueItem>;

export const ListicleGroup = z.object({
  theme: z.string().describe('Unifying theme'),
  items: z.array(ItemReference).describe('Items in this group (3-7)'),
  suggested_title: z.string().describe('Working title for the listicle'),
  coherence: z.string().describe('Why these items belong together'),
  strength: PostStrength.describe('Group strength rating'),
}).describe('Auto-grouped items that form a listicle');

export type ListicleGroup = z.infer<typeof ListicleGroup>;

export const DroppedItem = z.object({
  item_ref: z.string().describe("Reference to dropped item (e.g., 'positions[3]')"),
  reason: DropReason.describe('Why this item was dropped'),
  reason_detail: z.string().describe('Specific explanation'),
  salvageable: z.boolean().describe('Could this be rescued with enrichment?'),
  salvage_suggestion: z.string().nullable().optional().describe('How to salvage if possible'),
}).describe('Item that did not make the queue');

export type DroppedItem = z.infer<typeof DroppedItem>;

// =============================================================================
// COMPLETE STRATEGIST OUTPUT
// =============================================================================

export const LinkedInStrategyOutput = z.object({
  // Inventory summary
  source_summary: z.string().describe('Brief summary of what was in the inventory'),
  total_items_reviewed: z.number().describe('Total number of items reviewed'),

  // Main output: the post queue
  post_queue: z.array(PostQueueItem).describe('All viable posts, ordered by priority'),

  // Auto-grouped listicles
  listicle_groups: z.array(ListicleGroup).default([]).describe('How items were grouped into listicles'),

  // What didn't make it
  dropped_items: z.array(DroppedItem).default([]).describe('Items that did not qualify'),

  // Overall assessment
  inventory_quality: z.string().describe('Overall assessment of inventory richness for LinkedIn'),
  top_opportunities: z.array(z.string()).describe('2-3 sentence summary of best content opportunities'),
  gaps: z.array(z.string()).default([]).describe('What is missing that would make this content better'),
}).describe('Complete output from the LinkedIn strategist');

export type LinkedInStrategyOutput = z.infer<typeof LinkedInStrategyOutput>;
