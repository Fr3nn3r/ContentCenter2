import { transcriptStorage } from './stores';
import type { Transcript } from '../lib/youtube';

/**
 * @deprecated Use transcriptStorage directly from './stores'
 * These functions are kept for backward compatibility.
 */

export async function saveTranscript(transcript: Transcript): Promise<void> {
  const result = await transcriptStorage.save(transcript.videoId, transcript);
  if (!result.success) {
    throw new Error(result.error.message);
  }
}

export async function loadTranscript(videoId: string): Promise<Transcript | null> {
  const result = await transcriptStorage.load(videoId);
  if (!result.success) {
    throw new Error(result.error.message);
  }
  return result.data;
}

export async function listTranscripts(): Promise<string[]> {
  const result = await transcriptStorage.listKeys();
  if (!result.success) {
    return [];
  }
  return result.data;
}

export async function hasTranscript(videoId: string): Promise<boolean> {
  const result = await transcriptStorage.exists(videoId);
  if (!result.success) {
    return false;
  }
  return result.data;
}
