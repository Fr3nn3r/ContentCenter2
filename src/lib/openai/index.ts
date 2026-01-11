/**
 * OpenAI module exports.
 */

export { client, getClient } from './client';
export { runStructuredPrompt, runStructuredPromptWithSchema } from './structured';
export type {
  ChatCompletionMessageParam,
  ChatCompletionSystemMessageParam,
  ChatCompletionUserMessageParam,
  ChatCompletionAssistantMessageParam,
  ChatCompletion,
  ChatCompletionMessage,
  StructuredOutputConfig,
} from './types';
