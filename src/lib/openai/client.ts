import OpenAI from 'openai';
import { env } from '../env';

/**
 * Singleton OpenAI client instance.
 *
 * The OpenAI SDK automatically reads OPENAI_API_KEY from environment.
 * We validate the key exists via env.ts before any API calls.
 */

let _client: OpenAI | null = null;

/**
 * Get the OpenAI client singleton.
 * Lazily initialized on first access.
 * Validates OPENAI_API_KEY exists before creating client.
 */
export function getClient(): OpenAI {
  if (!_client) {
    // This will throw if OPENAI_API_KEY is missing
    const apiKey = env.OPENAI_API_KEY;
    _client = new OpenAI({
      apiKey,
      // Allow browser usage for local development
      // In production, API calls should go through a backend
      dangerouslyAllowBrowser: true,
    });
  }
  return _client;
}

/**
 * Export client as a getter for convenience.
 * Usage: import { client } from './client';
 */
export const client = new Proxy({} as OpenAI, {
  get(_, prop) {
    return Reflect.get(getClient(), prop);
  },
});
