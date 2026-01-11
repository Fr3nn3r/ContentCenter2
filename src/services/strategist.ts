import { runStructuredPrompt } from '../lib/openai/structured';
import type { ContentInventory } from '../schemas/content-inventory';
import type { LinkedInStrategyOutput } from '../schemas/linkedin-strategy';

/**
 * Result type for strategist operations
 */
export type StrategistResult =
  | { success: true; data: LinkedInStrategyOutput }
  | { success: false; error: string; code: 'EMPTY_INVENTORY' | 'API_ERROR' };

/**
 * Run the LinkedIn strategist on a content inventory.
 *
 * Takes a ContentInventory and produces a LinkedInStrategyOutput with:
 * - Prioritized post queue with hook recommendations
 * - Listicle groupings
 * - Dropped items with explanations
 *
 * @param inventory - ContentInventory from extraction
 * @returns StrategistResult with LinkedInStrategyOutput or error
 */
export async function runStrategist(
  inventory: ContentInventory
): Promise<StrategistResult> {
  // Validate inventory has some content
  const hasContent =
    inventory.hooks.length > 0 ||
    inventory.quotable_lines.length > 0 ||
    inventory.stories.length > 0 ||
    inventory.frameworks.length > 0 ||
    inventory.positions.length > 0 ||
    inventory.ideas.length > 0 ||
    inventory.explanations.length > 0 ||
    inventory.distinctions.length > 0 ||
    inventory.debates.length > 0 ||
    inventory.problem_solutions.length > 0 ||
    inventory.data_points.length > 0 ||
    inventory.before_afters.length > 0 ||
    inventory.lessons.length > 0 ||
    inventory.tactical_advice.length > 0 ||
    inventory.analogies.length > 0 ||
    inventory.questions.length > 0;

  if (!hasContent) {
    return {
      success: false,
      error: 'Inventory has no content items to process',
      code: 'EMPTY_INVENTORY',
    };
  }

  // Extract context from inventory metadata
  const sourceTitle = inventory.meta.title ?? 'Unknown';
  const speakers = inventory.meta.speakers?.join(', ') ?? 'Unknown';
  const primaryTopic = inventory.meta.primary_topic ?? 'Not specified';
  const durationMinutes = inventory.meta.duration_minutes?.toString() ?? 'Unknown';
  const contentRichness = inventory.meta.content_richness ?? 'Unknown';

  // Serialize inventory to JSON
  const inventoryJson = JSON.stringify(inventory, null, 2);

  try {
    const result = await runStructuredPrompt<LinkedInStrategyOutput>(
      'src/prompts/strategist/linkedin.md',
      {
        source_title: sourceTitle,
        speakers,
        primary_topic: primaryTopic,
        duration_minutes: durationMinutes,
        content_richness: contentRichness,
        inventory_json: inventoryJson,
      }
    );

    return {
      success: true,
      data: result,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return {
      success: false,
      error: `Strategist API call failed: ${message}`,
      code: 'API_ERROR',
    };
  }
}
