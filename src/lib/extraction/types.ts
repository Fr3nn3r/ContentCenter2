import { z } from 'zod';

// Tier enum
export const ExtractionTier = z.enum(['tier1', 'tier2', 'tier3']);
export type ExtractionTier = z.infer<typeof ExtractionTier>;

// Tier boundaries (character counts)
export const TIER_BOUNDARIES = {
  TIER1_MAX: 40_000,      // < 40K: single pass
  TIER2_MAX: 100_000,     // 40K-100K: scan + extract
  // > 100K: hierarchical
} as const;

// Extraction input
export interface ExtractionInput {
  transcript: string;
  title?: string;
  speaker?: string;
  url?: string;
  durationMinutes?: number;
}

// Extraction result (discriminated union)
export const ExtractionResult = z.discriminatedUnion('success', [
  z.object({
    success: z.literal(true),
    data: z.object({
      tier: ExtractionTier,
      inventory: z.any(), // ContentInventory - avoid circular import
    }),
  }),
  z.object({
    success: z.literal(false),
    error: z.object({
      code: z.enum(['TIER_NOT_IMPLEMENTED', 'EXTRACTION_FAILED', 'VALIDATION_ERROR']),
      message: z.string(),
      tier: ExtractionTier.optional(),
    }),
  }),
]);
export type ExtractionResult = z.infer<typeof ExtractionResult>;
