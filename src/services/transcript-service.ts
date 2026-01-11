import {
  parseVideoId,
  fetchTranscript,
  type TranscriptResult,
} from '../lib/youtube';
import { loadTranscript, saveTranscript } from '../storage';

/**
 * Get a transcript for a YouTube video.
 *
 * Orchestrates the full flow:
 * 1. Parse video ID from URL or direct ID
 * 2. Check local cache
 * 3. Fetch from API if not cached
 * 4. Save to cache
 * 5. Return result
 *
 * @param videoUrl - YouTube URL or video ID
 * @returns TranscriptResult - success with transcript data, or error details
 *
 * @example
 * ```typescript
 * const result = await getTranscript('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
 * if (result.success) {
 *   console.log(result.data.segments);
 * }
 * ```
 */
export async function getTranscript(videoUrl: string): Promise<TranscriptResult> {
  // Parse video ID from URL or direct ID
  const videoId = parseVideoId(videoUrl);
  if (!videoId) {
    return {
      success: false,
      error: {
        code: 'PARSE_ERROR',
        message: 'Invalid YouTube URL or video ID',
      },
    };
  }

  // Check cache first
  const cached = await loadTranscript(videoId);
  if (cached) {
    return {
      success: true,
      data: cached,
    };
  }

  // Fetch from API
  const result = await fetchTranscript(videoId);

  // Cache successful results
  if (result.success) {
    try {
      await saveTranscript(result.data);
    } catch (error) {
      // Log but don't fail if caching fails
      console.warn('Failed to cache transcript:', error);
    }
  }

  return result;
}

/**
 * Get a transcript, bypassing the cache.
 * Useful for refreshing stale transcripts.
 *
 * @param videoUrl - YouTube URL or video ID
 * @returns TranscriptResult - success with transcript data, or error details
 */
export async function refreshTranscript(videoUrl: string): Promise<TranscriptResult> {
  const videoId = parseVideoId(videoUrl);
  if (!videoId) {
    return {
      success: false,
      error: {
        code: 'PARSE_ERROR',
        message: 'Invalid YouTube URL or video ID',
      },
    };
  }

  // Fetch fresh from API
  const result = await fetchTranscript(videoId);

  // Update cache with new result
  if (result.success) {
    try {
      await saveTranscript(result.data);
    } catch (error) {
      console.warn('Failed to cache transcript:', error);
    }
  }

  return result;
}
