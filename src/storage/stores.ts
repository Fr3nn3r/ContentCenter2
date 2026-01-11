import { FileStorageAdapter } from './file-adapter';
import { TranscriptSchema, type Transcript } from '../lib/youtube';

/**
 * Pre-configured storage instances for each entity type.
 * Import these in services instead of creating adapters directly.
 */

export const transcriptStorage = new FileStorageAdapter<Transcript>({
  directory: './data/transcripts',
  schema: TranscriptSchema,
});

// Future: Add more stores as needed
// export const inventoryStorage = new FileStorageAdapter<ContentInventory>({...});
// export const postStorage = new FileStorageAdapter<LinkedInPost>({...});
