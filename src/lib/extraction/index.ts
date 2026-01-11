// Barrel export for extraction module
export { extractContent } from './service';
export { getTier, isTierImplemented, getTierPromptPath } from './tier-router';
export type {
  ExtractionTier,
  ExtractionInput,
  ExtractionResult
} from './types';
export { TIER_BOUNDARIES, ExtractionResult as ExtractionResultSchema } from './types';
