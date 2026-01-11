import { FileStorageAdapter } from './file-adapter';
import { TranscriptSchema, type Transcript } from '../lib/youtube';
import { LinkedInStrategyOutput, type LinkedInStrategyOutput as LinkedInStrategyOutputType } from '../schemas/linkedin-strategy';
import { ContentInventory, type ContentInventory as ContentInventoryType } from '../schemas/content-inventory';

/**
 * Pre-configured storage instances for each entity type.
 * Import these in services instead of creating adapters directly.
 */

export const transcriptStorage = new FileStorageAdapter<Transcript>({
  directory: './data/transcripts',
  schema: TranscriptSchema,
});

export const strategyStorage = new FileStorageAdapter<LinkedInStrategyOutputType>({
  directory: './data/strategies',
  schema: LinkedInStrategyOutput,
});

export const inventoryStorage = new FileStorageAdapter<ContentInventoryType>({
  directory: './data/inventories',
  schema: ContentInventory,
});
