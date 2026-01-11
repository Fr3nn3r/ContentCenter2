import { runStructuredPrompt } from '../openai';
import { getTier, isTierImplemented, getTierPromptPath } from './tier-router';
import type { ExtractionInput, ExtractionResult } from './types';
import type { ContentInventory } from '../../schemas/content-inventory';

/**
 * Extract content inventory from a transcript.
 *
 * Routes to appropriate tier based on transcript length,
 * runs the extraction prompt, and returns structured inventory.
 */
export async function extractContent(
  input: ExtractionInput
): Promise<ExtractionResult> {
  const tier = getTier(input.transcript);

  // Check if tier is implemented
  if (!isTierImplemented(tier)) {
    return {
      success: false,
      error: {
        code: 'TIER_NOT_IMPLEMENTED',
        message: `Tier ${tier} extraction is not yet implemented. Transcript has ${input.transcript.length} characters.`,
        tier,
      },
    };
  }

  try {
    const promptPath = getTierPromptPath(tier);

    const inventory = await runStructuredPrompt<ContentInventory>(
      promptPath,
      {
        transcript: input.transcript,
        title: input.title ?? 'Unknown',
        speaker: input.speaker ?? 'Unknown',
        url: input.url ?? 'Not provided',
        duration_minutes: input.durationMinutes ?? 'Unknown',
      }
    );

    return {
      success: true,
      data: {
        tier,
        inventory,
      },
    };
  } catch (error) {
    return {
      success: false,
      error: {
        code: 'EXTRACTION_FAILED',
        message: error instanceof Error ? error.message : 'Unknown extraction error',
        tier,
      },
    };
  }
}
