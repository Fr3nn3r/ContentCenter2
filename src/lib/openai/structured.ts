import { zodResponseFormat } from 'openai/helpers/zod';
import type { z } from 'zod';
import { getClient } from './client';
import { loadPrompt } from '../prompts';
import { getSchema } from '../../schemas';
import type { PromptContext } from '../prompts';

/**
 * Run a prompt with structured output.
 *
 * This is the main integration point connecting:
 * 1. Markdown prompts (with frontmatter + templates)
 * 2. Zod schemas (via schema_ref in frontmatter)
 * 3. OpenAI structured output (via zodResponseFormat)
 *
 * @param promptPath - Path to the markdown prompt file
 * @param context - Template variables to inject
 * @returns Parsed response matching the schema
 * @throws Error if prompt has no schema_ref
 */
export async function runStructuredPrompt<T>(
  promptPath: string,
  context: PromptContext = {}
): Promise<T> {
  const prompt = loadPrompt(promptPath, context);

  if (!prompt.config.schema_ref) {
    throw new Error(
      `Prompt "${prompt.config.name}" must have schema_ref for structured output. ` +
      `Add schema_ref to frontmatter or use client.chat.completions.create() directly.`
    );
  }

  const schema = getSchema(prompt.config.schema_ref);

  const client = getClient();
  const completion = await client.chat.completions.parse({
    model: prompt.config.model,
    messages: prompt.messages,
    temperature: prompt.config.temperature,
    max_tokens: prompt.config.max_tokens,
    response_format: zodResponseFormat(schema, prompt.config.name),
  });

  const parsed = completion.choices[0]?.message.parsed;
  if (!parsed) {
    throw new Error('No parsed response from OpenAI');
  }

  return parsed as T;
}

/**
 * Run a prompt with structured output using a specific schema.
 * Use this when you want to override the schema_ref in the prompt.
 *
 * @param promptPath - Path to the markdown prompt file
 * @param schema - Zod schema to use for structured output
 * @param context - Template variables to inject
 * @returns Parsed response matching the schema
 */
export async function runStructuredPromptWithSchema<T extends z.ZodSchema>(
  promptPath: string,
  schema: T,
  context: PromptContext = {}
): Promise<z.infer<T>> {
  const prompt = loadPrompt(promptPath, context);

  const client = getClient();
  const completion = await client.chat.completions.parse({
    model: prompt.config.model,
    messages: prompt.messages,
    temperature: prompt.config.temperature,
    max_tokens: prompt.config.max_tokens,
    response_format: zodResponseFormat(schema, prompt.config.name),
  });

  const parsed = completion.choices[0]?.message.parsed;
  if (!parsed) {
    throw new Error('No parsed response from OpenAI');
  }

  return parsed;
}
