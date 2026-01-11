import type OpenAI from 'openai';

/**
 * Re-export useful types from OpenAI SDK for convenience.
 */

// Chat completion types
export type ChatCompletionMessageParam = OpenAI.ChatCompletionMessageParam;
export type ChatCompletionSystemMessageParam = OpenAI.ChatCompletionSystemMessageParam;
export type ChatCompletionUserMessageParam = OpenAI.ChatCompletionUserMessageParam;
export type ChatCompletionAssistantMessageParam = OpenAI.ChatCompletionAssistantMessageParam;

// Response types
export type ChatCompletion = OpenAI.ChatCompletion;
export type ChatCompletionMessage = OpenAI.ChatCompletionMessage;

/**
 * Configuration for structured output calls.
 */
export interface StructuredOutputConfig {
  /** Model to use (e.g., 'gpt-4o-2024-08-06') */
  model: string;
  /** Temperature for response generation (0-2) */
  temperature?: number;
  /** Maximum tokens in response */
  maxTokens?: number;
}
