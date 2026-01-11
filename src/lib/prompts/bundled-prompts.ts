/**
 * Bundled prompts for browser use.
 * Vite's ?raw suffix imports files as strings at build time.
 */

// Import prompts as raw strings
import tier1Extraction from '@/prompts/extraction/tier1.md?raw';
import linkedinStrategist from '@/prompts/strategist/linkedin.md?raw';

/**
 * Map of prompt paths to their content.
 * Paths should match what's passed to loadPrompt().
 */
export const bundledPrompts: Record<string, string> = {
  'src/prompts/extraction/tier1.md': tier1Extraction,
  'src/prompts/strategist/linkedin.md': linkedinStrategist,
};

/**
 * Get a bundled prompt by path.
 * Returns undefined if prompt not found.
 */
export function getBundledPrompt(path: string): string | undefined {
  // Normalize path - strip leading ./ or / and try variations
  const normalizedPath = path.replace(/^\.?\//, '');

  return bundledPrompts[normalizedPath]
    ?? bundledPrompts[path]
    ?? bundledPrompts[`./${normalizedPath}`];
}
