// Storage types and interfaces
export * from './types';

// File-based storage adapter
export * from './file-adapter';

// Pre-configured storage instances
export * from './stores';

// Re-export legacy functions for backward compatibility during migration
// These can be removed once all consumers use the new pattern
export {
  saveTranscript,
  loadTranscript,
  listTranscripts,
  hasTranscript,
} from './transcript-store';
