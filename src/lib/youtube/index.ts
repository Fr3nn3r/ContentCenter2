// YouTube URL parsing utilities
export { parseVideoId, isValidYouTubeUrl } from './url-parser';

// Transcript fetching
export { fetchTranscript } from './transcript-client';

// Transcript types and schemas
export {
  // Schemas
  TranscriptSegmentSchema,
  TranscriptSchema,
  TranscriptErrorCodeSchema,
  TranscriptErrorSchema,
  TranscriptSuccessSchema,
  TranscriptFailureSchema,
  TranscriptResultSchema,
  // Types
  type TranscriptSegment,
  type Transcript,
  type TranscriptErrorCode,
  type TranscriptError,
  type TranscriptSuccess,
  type TranscriptFailure,
  type TranscriptResult,
} from './types';
