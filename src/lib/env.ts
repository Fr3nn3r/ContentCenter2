import 'dotenv/config';

/**
 * Environment configuration with validation.
 * Validates required environment variables at runtime.
 */

function getRequiredEnv(key: string): string {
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
