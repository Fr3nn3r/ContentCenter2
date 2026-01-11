// Storage types and interfaces
export * from './types';

// Browser-compatible memory adapter
export * from './memory-adapter';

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
