import type { IStorage, StorageResult, FileStorageConfig } from './types';

/**
 * In-memory storage adapter for browser use.
 * Data is lost on page refresh - this is a placeholder until API layer is built.
 */
export class MemoryStorageAdapter<T> implements IStorage<T> {
  private readonly store = new Map<string, T>();
  private readonly schema: FileStorageConfig<T>['schema'];

  constructor(config: FileStorageConfig<T>) {
    this.schema = config.schema;
  }

  async save(key: string, entity: T): Promise<StorageResult<void>> {
    this.store.set(key, entity);
    return { success: true, data: undefined };
  }

  async load(key: string): Promise<StorageResult<T | null>> {
    const data = this.store.get(key);
    if (!data) {
      return { success: true, data: null };
    }
    return { success: true, data };
  }

  async delete(key: string): Promise<StorageResult<void>> {
    this.store.delete(key);
    return { success: true, data: undefined };
  }

  async exists(key: string): Promise<StorageResult<boolean>> {
    return { success: true, data: this.store.has(key) };
  }

  async listKeys(): Promise<StorageResult<string[]>> {
    return { success: true, data: Array.from(this.store.keys()) };
  }

  async listAll(): Promise<StorageResult<T[]>> {
    return { success: true, data: Array.from(this.store.values()) };
  }
}
