import { z } from 'zod';

/**
 * Individual segment from transcript API.
 * Contains text with timing information.
 */
export const TranscriptSegmentSchema = z.object({
  /** The transcribed text for this segment */
  text: z.string(),
  /** Offset from video start in milliseconds */
  offset: z.number(),
  /** Duration of this segment in milliseconds */
  duration: z.number(),
});

export type TranscriptSegment = z.infer<typeof TranscriptSegmentSchema>;

/**
 * Full transcript with metadata.
 * Represents a complete transcript for a YouTube video.
 */
export const TranscriptSchema = z.object({
  /** YouTube video ID */
  videoId: z.string(),
  /** Array of transcript segments */
  segments: z.array(TranscriptSegmentSchema),
  /** Language code (e.g., 'en', 'es') */
  language: z.string().optional(),
  /** ISO datetime when transcript was fetched */
  fetchedAt: z.string(),
});

export type Transcript = z.infer<typeof TranscriptSchema>;

/**
 * Error codes for transcript operations.
 */
export const TranscriptErrorCodeSchema = z.enum([
  'NOT_FOUND',
  'API_ERROR',
  'PARSE_ERROR',
  'NETWORK_ERROR',
]);

export type TranscriptErrorCode = z.infer<typeof TranscriptErrorCodeSchema>;

/**
 * Error information for failed transcript operations.
 */
export const TranscriptErrorSchema = z.object({
  /** Error classification */
  code: TranscriptErrorCodeSchema,
  /** Human-readable error message */
  message: z.string(),
  /** HTTP status code if applicable */
  statusCode: z.number().optional(),
});

export type TranscriptError = z.infer<typeof TranscriptErrorSchema>;

/**
 * Successful transcript result.
 */
export const TranscriptSuccessSchema = z.object({
  success: z.literal(true),
  data: TranscriptSchema,
});

export type TranscriptSuccess = z.infer<typeof TranscriptSuccessSchema>;

/**
 * Failed transcript result.
 */
export const TranscriptFailureSchema = z.object({
  success: z.literal(false),
  error: TranscriptErrorSchema,
});

export type TranscriptFailure = z.infer<typeof TranscriptFailureSchema>;

/**
 * Discriminated union for transcript operation results.
 * Use `result.success` to narrow the type.
 */
export const TranscriptResultSchema = z.discriminatedUnion('success', [
  TranscriptSuccessSchema,
  TranscriptFailureSchema,
]);

export type TranscriptResult = z.infer<typeof TranscriptResultSchema>;
