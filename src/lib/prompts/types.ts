/**
 * Type definitions for the markdown-first prompt system.
 */

/**
 * YAML frontmatter configuration for prompts.
 * Parsed from the --- section at the top of markdown files.
 */
export interface PromptConfig {
  /** Unique identifier for the prompt */
  name: string;
  /** OpenAI model to use (e.g., "gpt-4o-2024-08-06") */
  model: string;
  /** Temperature for response generation (0-2) */
  temperature: number;
  /** Maximum tokens in response */
  max_tokens: number;
  /** Reference to Zod schema in registry (optional) */
  schema_ref?: string;
  /** Human-readable description of the prompt's purpose */
  description?: string;
  /** Semantic version for prompt tracking */
  version?: string;
}

/**
 * Chat message after role marker parsing.
 * Each section marked with system:/user:/assistant: becomes a message.
 */
export interface ParsedMessage {
  /** Message role for OpenAI chat API */
  role: 'system' | 'user' | 'assistant';
  /** Message content (template rendered) */
  content: string;
}

/**
 * Complete loaded prompt ready for OpenAI API.
 */
export interface LoadedPrompt {
  /** Parsed YAML frontmatter configuration */
  config: PromptConfig;
  /** Chat messages extracted from role markers */
  messages: ParsedMessage[];
  /** Original markdown body (for debugging) */
  rawContent: string;
}

/**
 * Template variables passed to prompt loader.
 * These replace {{ variable }} placeholders in prompts.
 */
export type PromptContext = Record<string, unknown>;
