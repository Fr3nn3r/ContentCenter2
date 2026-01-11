import { z } from 'zod';

/**
 * Content Inventory Schemas for Extraction Pipeline
 *
 * Converted from Python Pydantic schema (scratch/schema.py) to TypeScript Zod.
 * Handles multi-topic content, philosophical/scientific content, and various position types.
 */

// =============================================================================
// ENUMS
// =============================================================================

export const SourceType = z.enum([
  'youtube_transcript',
  'podcast_transcript',
  'github_repo',
  'conversation',
  'lecture',
  'interview',
]).describe('Type of source content');

export type SourceType = z.infer<typeof SourceType>;

export const ContentRichness = z.enum([
  'high',
  'medium',
  'low',
]).describe('Overall content richness level');

export type ContentRichness = z.infer<typeof ContentRichness>;

export const HookType = z.enum([
  'question',
  'bold_claim',
  'story_open',
  'pain_callout',
  'counterintuitive',
  'metaphor',
  'data_hook',
  'mystery',
  'provocative',
]).describe('Type of attention-grabbing hook');

export type HookType = z.infer<typeof HookType>;

export const EmotionTag = z.enum([
  'curiosity',
  'fear',
  'aspiration',
  'surprise',
  'recognition',
  'urgency',
  'wonder',
  'confusion',
  'delight',
]).describe('Emotional response the content evokes');

export type EmotionTag = z.infer<typeof EmotionTag>;

export const EvidenceType = z.enum([
  'quote',
  'metric',
  'study',
  'example',
  'thought_experiment',
  'analogy',
  'historical',
  'personal_experience',
]).describe('Type of supporting evidence');

export type EvidenceType = z.infer<typeof EvidenceType>;

export const PositionType = z.enum([
  'contrarian',
  'synthesis',
  'extension',
  'prediction',
  'interpretation',
  'preference',
  'hypothesis',
]).describe('What kind of position: contrarian challenges convention, synthesis combines ideas, extension builds on existing, prediction claims future, interpretation reads evidence, preference is values-based, hypothesis is speculative');

export type PositionType = z.infer<typeof PositionType>;

// =============================================================================
// EXTRACTION METADATA
// =============================================================================

export const ExtractionMetadata = z.object({
  timestamp: z.string().optional().describe('Timestamp in transcript (e.g., "15:45")'),
  timestamp_end: z.string().optional().describe('End timestamp if item spans a range'),
  speaker: z.string().optional().describe('Speaker name if multi-speaker content'),
  idea_cluster: z.string().optional().describe('ID linking variants of the same idea'),
}).describe('Traceability metadata for every extracted item');

export type ExtractionMetadata = z.infer<typeof ExtractionMetadata>;
