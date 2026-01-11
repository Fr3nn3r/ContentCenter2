import { z } from 'zod';
import { env } from '../env';
import type { Transcript, TranscriptResult, TranscriptSegment } from './types';

/**
 * Schema for individual chunk from RapidAPI response.
 * API returns timestamp as [start, end] tuple in seconds.
 */
const ApiChunkSchema = z.object({
  text: z.string(),
  timestamp: z.tuple([z.number(), z.number()]),
});

/**
 * Schema for RapidAPI transcript response.
 */
const ApiResponseDataSchema = z.object({
  available_langs: z.array(z.string()).optional(),
  chunks: z.array(ApiChunkSchema),
  lang: z.string(),
  text: z.string(),
});

const ApiResponseSchema = z.object({
  data: ApiResponseDataSchema,
  status: z.literal('success'),
});

type ApiResponse = z.infer<typeof ApiResponseSchema>;

/**
 * Transform API chunk to our TranscriptSegment format.
 * Converts timestamp tuple (seconds) to offset/duration (milliseconds).
 */
function transformChunk(chunk: z.infer<typeof ApiChunkSchema>): TranscriptSegment {
  const [start, end] = chunk.timestamp;
  return {
    text: chunk.text,
    offset: Math.round(start * 1000),
    duration: Math.round((end - start) * 1000),
  };
}

/**
 * Transform full API response to our Transcript format.
 */
function transformResponse(videoId: string, response: ApiResponse): Transcript {
  return {
    videoId,
    segments: response.data.chunks.map(transformChunk),
    language: response.data.lang,
    fetchedAt: new Date().toISOString(),
  };
}

/**
 * Fetch transcript from RapidAPI for a given video ID.
 * Returns a discriminated union Result type for type-safe error handling.
 *
 * @param videoId - YouTube video ID (11 characters)
 * @returns TranscriptResult - success with Transcript data, or error with details
 *
 * @example
 * ```typescript
 * const result = await fetchTranscript('dQw4w9WgXcQ');
 * if (result.success) {
 *   console.log(result.data.segments);
 * } else {
 *   console.error(result.error.code, result.error.message);
 * }
 * ```
 */
export async function fetchTranscript(videoId: string): Promise<TranscriptResult> {
  const url = `https://${env.RAPIDAPI_HOST}/transcript?url=https://www.youtube.com/watch?v=${videoId}&chunkSize=500`;

  let response: Response;
  try {
    response = await fetch(url, {
      method: 'GET',
      headers: {
        'x-rapidapi-host': env.RAPIDAPI_HOST,
        'x-rapidapi-key': env.RAPIDAPI_KEY,
      },
    });
  } catch (error) {
    return {
      success: false,
      error: {
        code: 'NETWORK_ERROR',
        message: error instanceof Error ? error.message : 'Network request failed',
      },
    };
  }

  // Handle HTTP errors
  if (response.status === 404) {
    return {
      success: false,
      error: {
        code: 'NOT_FOUND',
        message: 'No transcript available for this video',
        statusCode: 404,
      },
    };
  }

  if (!response.ok) {
    return {
      success: false,
      error: {
        code: 'API_ERROR',
        message: response.statusText || `HTTP ${response.status}`,
        statusCode: response.status,
      },
    };
  }

  // Parse and validate response
  let json: unknown;
  try {
    json = await response.json();
  } catch {
    return {
      success: false,
      error: {
        code: 'PARSE_ERROR',
        message: 'Failed to parse API response as JSON',
      },
    };
  }

  const parseResult = ApiResponseSchema.safeParse(json);
  if (!parseResult.success) {
    return {
      success: false,
      error: {
        code: 'PARSE_ERROR',
        message: `Invalid API response structure: ${parseResult.error.message}`,
      },
    };
  }

  // Transform and return success
  const transcript = transformResponse(videoId, parseResult.data);
  return {
    success: true,
    data: transcript,
  };
}
