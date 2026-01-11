import type { z } from 'zod';

/**
 * Type definitions for the schema registry.
 */

/**
 * Generic schema registry type.
 * Maps schema names to Zod schemas.
 */
export type SchemaRegistry = Record<string, z.ZodSchema>;

/**
 * Helper type to extract schema names from a registry.
 */
export type SchemaNames<T extends SchemaRegistry> = keyof T & string;

/**
 * Helper type to extract the inferred type from a schema in the registry.
 */
export type InferSchema<
  T extends SchemaRegistry,
  K extends keyof T
> = z.infer<T[K]>;
