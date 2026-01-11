import { z } from 'zod';

/**
 * Result type for storage operations.
 * Matches project pattern: { success: true, data } | { success: false, error }
 */
export type StorageResult<T> =
  | { success: true; data: T }
  | { success: false; error: { code: string; message: string } };

/**
 * Generic storage interface.
 * Implementations can be file-based, database, or in-memory.
 *
 * @typeParam T - The entity type being stored
 * @typeParam K - The key type (usually string)
 */
export interface IStorage<T, K = string> {
  /**
   * Save an entity. Creates or updates based on key.
   */
  save(key: K, entity: T): Promise<StorageResult<void>>;

  /**
   * Load an entity by key.
   * Returns success with null data if not found (not an error).
   */
  load(key: K): Promise<StorageResult<T | null>>;

  /**
   * Delete an entity by key.
   * Returns success even if entity didn't exist.
   */
  delete(key: K): Promise<StorageResult<void>>;

  /**
   * Check if an entity exists.
   */
  exists(key: K): Promise<StorageResult<boolean>>;

  /**
   * List all keys.
   */
  listKeys(): Promise<StorageResult<K[]>>;

  /**
   * List all entities.
   */
  listAll(): Promise<StorageResult<T[]>>;
}

/**
 * Configuration for file-based storage adapter.
 */
export interface FileStorageConfig<T> {
  /** Directory to store files */
  directory: string;
  /** File extension (default: .json) */
  extension?: string;
  /** Zod schema for validation on load */
  schema: z.ZodType<T>;
}
