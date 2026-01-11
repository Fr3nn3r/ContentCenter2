/**
 * Environment configuration with validation.
 * Validates required environment variables at runtime.
 *
 * NOTE: In browser context, these will return empty/default values.
 * Full functionality requires server-side execution (API layer).
 */

// Check if we're in a browser environment
const isBrowser = typeof window !== 'undefined';

function getRequiredEnv(key: string): string {
  // In browser, return empty string (API calls won't work but app won't crash)
  if (isBrowser) {
    // Try Vite's import.meta.env for VITE_ prefixed vars
    const viteKey = `VITE_${key}`;
    const viteValue = (import.meta as { env?: Record<string, string> }).env?.[viteKey];
    return viteValue ?? '';
  }

  const value = process.env[key];
  if (!value) {
    throw new Error(
      `Missing required environment variable: ${key}. ` +
      `Please create a .env file with ${key}=your_key. ` +
      `See .env.example for template.`
    );
  }
  return value;
}

function getOptionalEnv(key: string, defaultValue: string): string {
  if (isBrowser) {
    const viteKey = `VITE_${key}`;
    const viteValue = (import.meta as { env?: Record<string, string> }).env?.[viteKey];
    return viteValue ?? defaultValue;
  }
  return process.env[key] ?? defaultValue;
}

// Lazy validation - only throws when accessed
export const env = {
  get OPENAI_API_KEY(): string {
    return getRequiredEnv('OPENAI_API_KEY');
  },
  get OPENAI_MODEL(): string {
    return getOptionalEnv('OPENAI_MODEL', 'gpt-4o-2024-08-06');
  },
  get RAPIDAPI_KEY(): string {
    return getRequiredEnv('RAPIDAPI_KEY');
  },
  get RAPIDAPI_HOST(): string {
    return getOptionalEnv(
      'RAPIDAPI_HOST',
      'youtube-transcribe-fastest-youtube-transcriber.p.rapidapi.com'
    );
  },
} as const;

export type Env = typeof env;
