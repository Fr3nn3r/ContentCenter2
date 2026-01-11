import { TIER_BOUNDARIES, type ExtractionTier } from './types';

/**
 * Determine which extraction tier to use based on transcript length.
 */
export function getTier(transcript: string): ExtractionTier {
  const charCount = transcript.length;

  if (charCount < TIER_BOUNDARIES.TIER1_MAX) {
    return 'tier1';
  } else if (charCount < TIER_BOUNDARIES.TIER2_MAX) {
    return 'tier2';
  } else {
    return 'tier3';
  }
}

/**
 * Check if a tier is currently implemented.
 */
export function isTierImplemented(tier: ExtractionTier): boolean {
  // Only Tier 1 is implemented in Phase 4
  return tier === 'tier1';
}

/**
 * Get the prompt path for a tier.
 */
export function getTierPromptPath(tier: ExtractionTier): string {
  const paths: Record<ExtractionTier, string> = {
    tier1: 'src/prompts/extraction/tier1.md',
    tier2: 'src/prompts/extraction/tier2.md',  // Future
    tier3: 'src/prompts/extraction/tier3.md',  // Future
  };
  return paths[tier];
}
