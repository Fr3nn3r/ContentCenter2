import type { z } from 'zod';

/**
 * Schema Registry
 *
 * Maps schema_ref names from prompt frontmatter to Zod schemas.
 * Actual content schemas will be added in Phase 4.
 */

// Import schemas here as they are created
import { ExampleOutput } from './example';
import { ContentInventory } from './content-inventory';
// Example: import { LinkedInPost } from './linkedin-post';

/**
 * Central registry mapping schema names to Zod schemas.
 * Add new schemas here to make them available via schema_ref.
 */
export const schemaRegistry = {
  ExampleOutput,
  ContentInventory,
  // Additional schemas will be added here as they are created
  // LinkedInPost,
} as const;

/**
 * Type for valid schema names in the registry.
 */
export type SchemaName = keyof typeof schemaRegistry;

/**
 * Get a schema from the registry by name.
 *
 * @param name - The schema_ref name from prompt frontmatter
 * @returns The Zod schema
 * @throws Error if schema not found
 */
export function getSchema(name: string): z.ZodSchema {
  const schema = schemaRegistry[name as SchemaName];
  if (!schema) {
    const available = Object.keys(schemaRegistry).join(', ') || '(none registered)';
    throw new Error(
      `Unknown schema_ref: "${name}". ` +
      `Available schemas: ${available}. ` +
      `Register new schemas in src/schemas/index.ts`
    );
  }
  return schema;
}

/**
 * Check if a schema exists in the registry.
 *
 * @param name - The schema_ref name to check
 * @returns true if schema exists
 */
export function hasSchema(name: string): boolean {
  return name in schemaRegistry;
}

// Re-export types
export type { SchemaRegistry, SchemaNames, InferSchema } from './types';
