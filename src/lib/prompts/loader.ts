import matter from 'gray-matter';
import nunjucks from 'nunjucks';
import type { PromptConfig, ParsedMessage, LoadedPrompt, PromptContext } from './types';
import { getBundledPrompt } from './bundled-prompts';

// Check if we're in a browser environment
const isBrowser = typeof window !== 'undefined';

/**
 * Configure nunjucks environment.
 * autoescape: false - we want raw output for prompts (no HTML escaping)
 */
const nunjucksEnv = nunjucks.configure({ autoescape: false });

/**
 * Role marker pattern: matches "system:", "user:", or "assistant:" on their own line.
 */
const ROLE_MARKER_PATTERN = /^(system|user|assistant):\s*$/gm;

/**
 * Valid roles for chat messages.
 */
const VALID_ROLES = ['system', 'user', 'assistant'] as const;
type Role = typeof VALID_ROLES[number];

/**
 * Parse role markers from rendered prompt content.
 * Splits content into chat messages based on role markers.
 *
 * @param content - Rendered prompt content with role markers
 * @returns Array of parsed messages
 * @throws Error if no role markers found
 */
export function parseRoleMarkers(content: string): ParsedMessage[] {
  const messages: ParsedMessage[] = [];

  // Split content by role markers, keeping the delimiters
  const parts = content.split(ROLE_MARKER_PATTERN);

  // parts array alternates: [before, role, content, role, content, ...]
  // Skip the first part (content before first marker, usually empty or whitespace)
  let i = 1;
  while (i < parts.length) {
    const rolePart = parts[i]?.toLowerCase();
    const contentPart = parts[i + 1];

    if (rolePart && VALID_ROLES.includes(rolePart as Role) && contentPart !== undefined) {
      const trimmedContent = contentPart.trim();
      if (trimmedContent) {
        messages.push({
          role: rolePart as Role,
          content: trimmedContent,
        });
      }
    }

    i += 2;
  }

  if (messages.length === 0) {
    throw new Error(
      'No role markers found in prompt. ' +
      'Prompts must contain at least one role marker (system:, user:, or assistant:) on its own line.'
    );
  }

  return messages;
}

/**
 * Load and process a markdown prompt file.
 *
 * @param templatePath - Path to the markdown prompt file
 * @param context - Template variables to inject (optional)
 * @returns Loaded prompt with config, messages, and raw content
 * @throws Error if file not found or parsing fails
 */
export function loadPrompt(templatePath: string, context: PromptContext = {}): LoadedPrompt {
  let fileContent: string;

  if (isBrowser) {
    // In browser, use bundled prompts
    const bundled = getBundledPrompt(templatePath);
    if (!bundled) {
      throw new Error(`Prompt not bundled for browser: ${templatePath}`);
    }
    fileContent = bundled;
  } else {
    // In Node.js, use filesystem
    // Dynamic import to avoid bundling fs in browser
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const fs = require('fs');
    if (!fs.existsSync(templatePath)) {
      throw new Error(`Prompt file not found: ${templatePath}`);
    }
    fileContent = fs.readFileSync(templatePath, 'utf-8');
  }

  // Parse frontmatter and content using gray-matter
  const { data, content } = matter(fileContent);

  // Validate required frontmatter fields
  const config = validateConfig(data, templatePath);

  // Render template with nunjucks
  // SECURITY: Only render trusted templates from src/prompts/
  // User content should be passed via context variables, never in template source
  const renderedContent = nunjucksEnv.renderString(content, context);

  // Parse role markers to extract chat messages
  const messages = parseRoleMarkers(renderedContent);

  return {
    config,
    messages,
    rawContent: content,
  };
}

/**
 * Validate and type frontmatter data.
 */
function validateConfig(data: Record<string, unknown>, templatePath: string): PromptConfig {
  const errors: string[] = [];

  if (typeof data.name !== 'string') {
    errors.push('name (string) is required');
  }
  if (typeof data.model !== 'string') {
    errors.push('model (string) is required');
  }
  if (typeof data.temperature !== 'number') {
    errors.push('temperature (number) is required');
  }
  if (typeof data.max_tokens !== 'number') {
    errors.push('max_tokens (number) is required');
  }

  if (errors.length > 0) {
    throw new Error(
      `Invalid frontmatter in ${templatePath}:\n` +
      errors.map(e => `  - ${e}`).join('\n')
    );
  }

  return {
    name: data.name as string,
    model: data.model as string,
    temperature: data.temperature as number,
    max_tokens: data.max_tokens as number,
    schema_ref: data.schema_ref as string | undefined,
    description: data.description as string | undefined,
    version: data.version as string | undefined,
  };
}
