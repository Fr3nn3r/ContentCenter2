import { MemoryStorageAdapter } from './memory-adapter';
import { TranscriptSchema, type Transcript } from '../lib/youtube';
import { LinkedInStrategyOutput, type LinkedInStrategyOutput as LinkedInStrategyOutputType } from '../schemas/linkedin-strategy';
import { ContentInventory, type ContentInventory as ContentInventoryType } from '../schemas/content-inventory';

/**
 * Pre-configured storage instances for each entity type.
 *
 * NOTE: Uses in-memory storage for browser compatibility.
 * Data is lost on page refresh. Full persistence requires an API layer.
 */

export const transcriptStorage = new MemoryStorageAdapter<Transcript>({
  directory: './data/transcripts',
  schema: TranscriptSchema,
});

export const strategyStorage = new MemoryStorageAdapter<LinkedInStrategyOutputType>({
  directory: './data/strategies',
  schema: LinkedInStrategyOutput,
});

export const inventoryStorage = new MemoryStorageAdapter<ContentInventoryType>({
  directory: './data/inventories',
  schema: ContentInventory,
});
