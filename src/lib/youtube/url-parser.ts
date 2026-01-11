import YouTubeVideoId from 'youtube-video-id';

/**
 * YouTube video IDs are 11 characters: alphanumeric, underscore, hyphen.
 */
const YOUTUBE_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;

/**
 * Validate that a string is a valid YouTube video ID format.
 */
function isValidVideoId(id: string): boolean {
  return YOUTUBE_ID_REGEX.test(id);
}

/**
 * Parse a YouTube video ID from various input formats.
 * Handles: full URLs, short URLs (youtu.be), embeds, shorts, and direct video IDs.
 *
 * @param input - YouTube URL or video ID
 * @returns Video ID string or null if invalid
 */
export function parseVideoId(input: string): string | null {
  if (!input || typeof input !== 'string') {
    return null;
  }

  const trimmed = input.trim();
  if (!trimmed) {
    return null;
  }

  // Use youtube-video-id to extract the ID
  const videoId = YouTubeVideoId(trimmed);

  // Validate the extracted ID matches YouTube's format
  if (videoId && isValidVideoId(videoId)) {
    return videoId;
  }

  return null;
}

/**
 * Check if a string is a valid YouTube URL or video ID.
 *
 * @param input - String to validate
 * @returns true if valid YouTube URL or video ID
 */
export function isValidYouTubeUrl(input: string): boolean {
  return parseVideoId(input) !== null;
}
