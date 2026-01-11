import { describe, it, expect } from 'vitest';
import { parseVideoId, isValidYouTubeUrl } from '../url-parser';

describe('parseVideoId', () => {
  describe('valid YouTube URLs', () => {
    it('parses standard youtube.com watch URL', () => {
      expect(parseVideoId('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    });

    it('parses youtube.com URL without www', () => {
      expect(parseVideoId('https://youtube.com/watch?v=dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    });

    it('parses youtube.com URL with http', () => {
      expect(parseVideoId('http://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    });

    it('parses youtu.be short URL', () => {
      expect(parseVideoId('https://youtu.be/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    });

    it('parses mobile youtube URL', () => {
      expect(parseVideoId('https://m.youtube.com/watch?v=dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    });

    // Note: youtube-video-id library does not support embed/shorts URLs
    it('returns null for youtube embed URL (library limitation)', () => {
      expect(parseVideoId('https://www.youtube.com/embed/dQw4w9WgXcQ')).toBeNull();
    });

    it('returns null for youtube shorts URL (library limitation)', () => {
      expect(parseVideoId('https://www.youtube.com/shorts/dQw4w9WgXcQ')).toBeNull();
    });

    it('parses URL with additional query parameters', () => {
      expect(parseVideoId('https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=120')).toBe('dQw4w9WgXcQ');
    });

    it('parses URL with playlist parameter', () => {
      expect(parseVideoId('https://www.youtube.com/watch?v=dQw4w9WgXcQ&list=PLrAXtmErZgOeiKm4sgNOknGvNjby9efdf')).toBe('dQw4w9WgXcQ');
    });
  });

  describe('direct video IDs', () => {
    it('accepts valid 11-character video ID', () => {
      expect(parseVideoId('dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    });

    it('accepts video ID with underscores', () => {
      expect(parseVideoId('abc_def_123')).toBe('abc_def_123');
    });

    it('accepts video ID with hyphens', () => {
      expect(parseVideoId('abc-def-123')).toBe('abc-def-123');
    });

    it('accepts video ID with mixed characters', () => {
      expect(parseVideoId('aB3-_dE7f9G')).toBe('aB3-_dE7f9G');
    });
  });

  describe('invalid inputs', () => {
    it('returns null for empty string', () => {
      expect(parseVideoId('')).toBeNull();
    });

    it('returns null for whitespace only', () => {
      expect(parseVideoId('   ')).toBeNull();
    });

    it('returns null for null-like input', () => {
      expect(parseVideoId(null as unknown as string)).toBeNull();
    });

    it('returns null for undefined input', () => {
      expect(parseVideoId(undefined as unknown as string)).toBeNull();
    });

    it('returns null for non-string input', () => {
      expect(parseVideoId(12345 as unknown as string)).toBeNull();
    });

    it('returns null for video ID too short (10 chars)', () => {
      expect(parseVideoId('abcdefghij')).toBeNull();
    });

    it('returns null for video ID too long (12 chars)', () => {
      expect(parseVideoId('abcdefghijkl')).toBeNull();
    });

    it('returns null for invalid URL', () => {
      expect(parseVideoId('https://example.com/video')).toBeNull();
    });

    it('returns null for vimeo URL', () => {
      expect(parseVideoId('https://vimeo.com/12345678')).toBeNull();
    });

    it('returns null for ID with invalid characters', () => {
      expect(parseVideoId('abc!@#$%^&*(')).toBeNull();
    });
  });

  describe('edge cases', () => {
    it('trims whitespace from input', () => {
      expect(parseVideoId('  dQw4w9WgXcQ  ')).toBe('dQw4w9WgXcQ');
    });

    it('trims whitespace from URL', () => {
      expect(parseVideoId('  https://youtu.be/dQw4w9WgXcQ  ')).toBe('dQw4w9WgXcQ');
    });
  });
});

describe('isValidYouTubeUrl', () => {
  it('returns true for valid YouTube URL', () => {
    expect(isValidYouTubeUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe(true);
  });

  it('returns true for valid video ID', () => {
    expect(isValidYouTubeUrl('dQw4w9WgXcQ')).toBe(true);
  });

  it('returns true for short URL', () => {
    expect(isValidYouTubeUrl('https://youtu.be/dQw4w9WgXcQ')).toBe(true);
  });

  it('returns false for invalid URL', () => {
    expect(isValidYouTubeUrl('https://example.com')).toBe(false);
  });

  it('returns false for empty string', () => {
    expect(isValidYouTubeUrl('')).toBe(false);
  });

  it('returns false for invalid video ID', () => {
    expect(isValidYouTubeUrl('short')).toBe(false);
  });
});
