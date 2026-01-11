import { mkdir, readFile, writeFile, readdir } from 'fs/promises';
import { join } from 'path';
import { TranscriptSchema, type Transcript } from '../lib/youtube';

/**
 * Base directory for transcript storage.
 * Transcripts are stored as JSON files named by video ID.
 */
const STORAGE_DIR = './data/transcripts';

/**
 * Get the file path for a transcript.
 */
function getTranscriptPath(videoId: string): string {
  return join(STORAGE_DIR, `${videoId}.json`);
}

/**
 * Ensure the storage directory exists.
 */
async function ensureStorageDir(): Promise<void> {
  await mkdir(STORAGE_DIR, { recursive: true });
}

/**
 * Save a transcript to local storage.
 *
 * @param transcript - The transcript to save
 * @throws Error if write fails
 */
export async function saveTranscript(transcript: Transcript): Promise<void> {
  await ensureStorageDir();
  const filePath = getTranscriptPath(transcript.videoId);
  const content = JSON.stringify(transcript, null, 2);
  await writeFile(filePath, content, 'utf-8');
}

/**
 * Load a transcript from local storage.
 *
 * @param videoId - The YouTube video ID
 * @returns The transcript if found and valid, null otherwise
 */
export async function loadTranscript(videoId: string): Promise<Transcript | null> {
  const filePath = getTranscriptPath(videoId);

  let content: string;
  try {
    content = await readFile(filePath, 'utf-8');
  } catch (error) {
    // File doesn't exist or can't be read
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      return null;
    }
    throw error;
  }

  // Parse and validate with Zod
  let json: unknown;
  try {
    json = JSON.parse(content);
  } catch {
    // Invalid JSON - treat as not found
    return null;
  }

  const result = TranscriptSchema.safeParse(json);
  if (!result.success) {
    // Invalid schema - treat as not found
    return null;
  }

  return result.data;
}

/**
 * List all stored transcript video IDs.
 *
 * @returns Array of video IDs that have transcripts stored
 */
export async function listTranscripts(): Promise<string[]> {
  try {
    await ensureStorageDir();
    const files = await readdir(STORAGE_DIR);
    return files
      .filter((file) => file.endsWith('.json'))
      .map((file) => file.replace('.json', ''));
  } catch {
    return [];
  }
}

/**
 * Check if a transcript exists in storage.
 *
 * @param videoId - The YouTube video ID
 * @returns true if transcript exists
 */
export async function hasTranscript(videoId: string): Promise<boolean> {
  const transcript = await loadTranscript(videoId);
  return transcript !== null;
}
