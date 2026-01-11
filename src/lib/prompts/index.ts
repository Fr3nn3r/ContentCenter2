/**
 * Prompt system exports.
 * Clean public API for loading and using prompts.
 */

// Type exports
export type {
  PromptConfig,
  ParsedMessage,
  LoadedPrompt,
  PromptContext,
} from './types';

// Function exports
export { loadPrompt, parseRoleMarkers } from './loader';
