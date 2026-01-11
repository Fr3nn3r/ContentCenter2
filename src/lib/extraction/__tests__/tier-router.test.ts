import { describe, it, expect } from 'vitest';
import { getTier, isTierImplemented, getTierPromptPath } from '../tier-router';
import { TIER_BOUNDARIES } from '../types';

describe('getTier', () => {
  describe('tier 1 classification (< 40K chars)', () => {
    it('returns tier1 for empty transcript', () => {
      expect(getTier('')).toBe('tier1');
    });

    it('returns tier1 for short transcript', () => {
      expect(getTier('Hello world')).toBe('tier1');
    });

    it('returns tier1 for transcript just under boundary', () => {
      const transcript = 'a'.repeat(TIER_BOUNDARIES.TIER1_MAX - 1);
      expect(getTier(transcript)).toBe('tier1');
    });

    it('returns tier1 for 39,999 characters', () => {
      const transcript = 'x'.repeat(39_999);
      expect(getTier(transcript)).toBe('tier1');
    });
  });

  describe('tier 2 classification (40K-100K chars)', () => {
    it('returns tier2 at exactly 40K characters', () => {
      const transcript = 'a'.repeat(TIER_BOUNDARIES.TIER1_MAX);
      expect(getTier(transcript)).toBe('tier2');
    });

    it('returns tier2 for transcript in middle of range', () => {
      const transcript = 'a'.repeat(70_000);
      expect(getTier(transcript)).toBe('tier2');
    });

    it('returns tier2 just under tier2 max boundary', () => {
      const transcript = 'a'.repeat(TIER_BOUNDARIES.TIER2_MAX - 1);
      expect(getTier(transcript)).toBe('tier2');
    });

    it('returns tier2 for 99,999 characters', () => {
      const transcript = 'x'.repeat(99_999);
      expect(getTier(transcript)).toBe('tier2');
    });
  });

  describe('tier 3 classification (> 100K chars)', () => {
    it('returns tier3 at exactly 100K characters', () => {
      const transcript = 'a'.repeat(TIER_BOUNDARIES.TIER2_MAX);
      expect(getTier(transcript)).toBe('tier3');
    });

    it('returns tier3 for very long transcript', () => {
      const transcript = 'a'.repeat(200_000);
      expect(getTier(transcript)).toBe('tier3');
    });

    it('returns tier3 for 100,001 characters', () => {
      const transcript = 'x'.repeat(100_001);
      expect(getTier(transcript)).toBe('tier3');
    });
  });

  describe('boundary values', () => {
    it('tier1/tier2 boundary is at TIER1_MAX (40,000)', () => {
      expect(TIER_BOUNDARIES.TIER1_MAX).toBe(40_000);
      expect(getTier('a'.repeat(39_999))).toBe('tier1');
      expect(getTier('a'.repeat(40_000))).toBe('tier2');
    });

    it('tier2/tier3 boundary is at TIER2_MAX (100,000)', () => {
      expect(TIER_BOUNDARIES.TIER2_MAX).toBe(100_000);
      expect(getTier('a'.repeat(99_999))).toBe('tier2');
      expect(getTier('a'.repeat(100_000))).toBe('tier3');
    });
  });
});

describe('isTierImplemented', () => {
  it('returns true for tier1', () => {
    expect(isTierImplemented('tier1')).toBe(true);
  });

  it('returns false for tier2', () => {
    expect(isTierImplemented('tier2')).toBe(false);
  });

  it('returns false for tier3', () => {
    expect(isTierImplemented('tier3')).toBe(false);
  });
});

describe('getTierPromptPath', () => {
  it('returns correct path for tier1', () => {
    expect(getTierPromptPath('tier1')).toBe('src/prompts/extraction/tier1.md');
  });

  it('returns correct path for tier2', () => {
    expect(getTierPromptPath('tier2')).toBe('src/prompts/extraction/tier2.md');
  });

  it('returns correct path for tier3', () => {
    expect(getTierPromptPath('tier3')).toBe('src/prompts/extraction/tier3.md');
  });

  it('all paths follow consistent naming pattern', () => {
    const tiers = ['tier1', 'tier2', 'tier3'] as const;
    tiers.forEach(tier => {
      const path = getTierPromptPath(tier);
      expect(path).toMatch(/^src\/prompts\/extraction\/tier[123]\.md$/);
    });
  });
});
