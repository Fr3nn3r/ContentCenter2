import { mkdir, readFile, writeFile, unlink, readdir } from 'fs/promises';
import { join } from 'path';
import type { IStorage, StorageResult, FileStorageConfig } from './types';

/**
 * File-based storage adapter.
 * Stores entities as JSON files in a directory.
 * Validates with Zod schema on load.
 */
export class FileStorageAdapter<T> implements IStorage<T> {
  private readonly directory: string;
  private readonly extension: string;
  private readonly schema: FileStorageConfig<T>['schema'];

  constructor(config: FileStorageConfig<T>) {
    this.directory = config.directory;
    this.extension = config.extension ?? '.json';
    this.schema = config.schema;
  }

  private getFilePath(key: string): string {
    return join(this.directory, `${key}${this.extension}`);
  }

  private async ensureDirectory(): Promise<void> {
    await mkdir(this.directory, { recursive: true });
  }

  async save(key: string, entity: T): Promise<StorageResult<void>> {
    try {
      await this.ensureDirectory();
      const content = JSON.stringify(entity, null, 2);
      await writeFile(this.getFilePath(key), content, 'utf-8');
      return { success: true, data: undefined };
    } catch (error) {
      return {
        success: false,
        error: {
          code: 'WRITE_ERROR',
          message: error instanceof Error ? error.message : 'Failed to save',
        },
      };
    }
  }

  async load(key: string): Promise<StorageResult<T | null>> {
    try {
      const content = await readFile(this.getFilePath(key), 'utf-8');
      const json = JSON.parse(content);
      const result = this.schema.safeParse(json);

      if (!result.success) {
        // Schema validation failed - treat as corrupted, return null
        return { success: true, data: null };
      }

      return { success: true, data: result.data };
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        // File not found is not an error - just doesn't exist
        return { success: true, data: null };
      }
      return {
        success: false,
        error: {
          code: 'READ_ERROR',
          message: error instanceof Error ? error.message : 'Failed to load',
        },
      };
    }
  }

  async delete(key: string): Promise<StorageResult<void>> {
    try {
      await unlink(this.getFilePath(key));
      return { success: true, data: undefined };
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        // Already doesn't exist - success
        return { success: true, data: undefined };
      }
      return {
        success: false,
        error: {
          code: 'DELETE_ERROR',
          message: error instanceof Error ? error.message : 'Failed to delete',
        },
      };
    }
  }

  async exists(key: string): Promise<StorageResult<boolean>> {
    const result = await this.load(key);
    if (!result.success) {
      return result as StorageResult<boolean>;
    }
    return { success: true, data: result.data !== null };
  }

  async listKeys(): Promise<StorageResult<string[]>> {
    try {
      await this.ensureDirectory();
      const files = await readdir(this.directory);
      const keys = files
        .filter((f) => f.endsWith(this.extension))
        .map((f) => f.slice(0, -this.extension.length));
      return { success: true, data: keys };
    } catch (error) {
      return {
        success: false,
        error: {
          code: 'LIST_ERROR',
          message: error instanceof Error ? error.message : 'Failed to list',
        },
      };
    }
  }

  async listAll(): Promise<StorageResult<T[]>> {
    const keysResult = await this.listKeys();
    if (!keysResult.success) {
      return keysResult as StorageResult<T[]>;
    }

    const entities: T[] = [];
    for (const key of keysResult.data) {
      const result = await this.load(key);
      if (result.success && result.data !== null) {
        entities.push(result.data);
      }
    }
    return { success: true, data: entities };
  }
}
