import { describe, it, expect } from 'vitest';
import { getSchema, hasSchema, schemaRegistry } from '../index';
import { ContentInventory, SourceType, ContentRichness, HookType, Hook, ExtractionMetadata } from '../content-inventory';
import { LinkedInStrategyOutput, LinkedInFormat, HookSource, PostStrength } from '../linkedin-strategy';

describe('Schema Registry', () => {
  describe('getSchema', () => {
    it('returns ExampleOutput schema', () => {
      const schema = getSchema('ExampleOutput');
      expect(schema).toBeDefined();
    });

    it('returns ContentInventory schema', () => {
      const schema = getSchema('ContentInventory');
      expect(schema).toBeDefined();
    });

    it('returns LinkedInStrategyOutput schema', () => {
      const schema = getSchema('LinkedInStrategyOutput');
      expect(schema).toBeDefined();
    });

    it('throws error for unknown schema', () => {
      expect(() => getSchema('NonExistent')).toThrow('Unknown schema_ref: "NonExistent"');
    });

    it('error message lists available schemas', () => {
      expect(() => getSchema('Invalid')).toThrow('Available schemas:');
    });
  });

  describe('hasSchema', () => {
    it('returns true for registered schemas', () => {
      expect(hasSchema('ExampleOutput')).toBe(true);
      expect(hasSchema('ContentInventory')).toBe(true);
      expect(hasSchema('LinkedInStrategyOutput')).toBe(true);
    });

    it('returns false for unregistered schemas', () => {
      expect(hasSchema('NonExistent')).toBe(false);
      expect(hasSchema('')).toBe(false);
      expect(hasSchema('invalid')).toBe(false);
    });
  });

  describe('schemaRegistry', () => {
    it('contains expected schemas', () => {
      expect(Object.keys(schemaRegistry)).toContain('ExampleOutput');
      expect(Object.keys(schemaRegistry)).toContain('ContentInventory');
      expect(Object.keys(schemaRegistry)).toContain('LinkedInStrategyOutput');
    });
  });
});

describe('Content Inventory Schema', () => {
  describe('SourceType enum', () => {
    it('accepts valid source types', () => {
      expect(SourceType.parse('youtube_transcript')).toBe('youtube_transcript');
      expect(SourceType.parse('podcast_transcript')).toBe('podcast_transcript');
      expect(SourceType.parse('github_repo')).toBe('github_repo');
      expect(SourceType.parse('conversation')).toBe('conversation');
      expect(SourceType.parse('lecture')).toBe('lecture');
      expect(SourceType.parse('interview')).toBe('interview');
    });

    it('rejects invalid source types', () => {
      expect(() => SourceType.parse('invalid')).toThrow();
      expect(() => SourceType.parse('')).toThrow();
    });
  });

  describe('ContentRichness enum', () => {
    it('accepts valid richness levels', () => {
      expect(ContentRichness.parse('high')).toBe('high');
      expect(ContentRichness.parse('medium')).toBe('medium');
      expect(ContentRichness.parse('low')).toBe('low');
    });

    it('rejects invalid richness levels', () => {
      expect(() => ContentRichness.parse('very_high')).toThrow();
    });
  });

  describe('HookType enum', () => {
    it('accepts all valid hook types', () => {
      const validTypes = [
        'question', 'bold_claim', 'story_open', 'pain_callout',
        'counterintuitive', 'metaphor', 'data_hook', 'mystery', 'provocative'
      ];
      validTypes.forEach(type => {
        expect(HookType.parse(type)).toBe(type);
      });
    });
  });

  describe('ExtractionMetadata', () => {
    it('accepts valid metadata with all fields', () => {
      const metadata = ExtractionMetadata.parse({
        timestamp: '15:45',
        timestamp_end: '16:30',
        speaker: 'John Doe',
        idea_cluster: 'cluster-1',
      });
      expect(metadata.timestamp).toBe('15:45');
      expect(metadata.speaker).toBe('John Doe');
    });

    it('accepts metadata with optional fields omitted', () => {
      const metadata = ExtractionMetadata.parse({});
      expect(metadata.timestamp).toBeUndefined();
    });
  });

  describe('Hook schema', () => {
    it('validates complete hook object', () => {
      const hook = Hook.parse({
        quote: 'This is a powerful opening line.',
        hook_type: 'bold_claim',
        emotion: 'curiosity',
        why_it_works: 'Creates immediate intrigue.',
        meta: { timestamp: '0:30' },
      });
      expect(hook.quote).toBe('This is a powerful opening line.');
      expect(hook.hook_type).toBe('bold_claim');
    });

    it('rejects hook missing required fields', () => {
      expect(() => Hook.parse({
        quote: 'Missing other fields',
      })).toThrow();
    });
  });

  describe('ContentInventory (minimal)', () => {
    it('validates minimal valid inventory', () => {
      const inventory = ContentInventory.parse({
        meta: {
          source_type: 'youtube_transcript',
          topics: ['AI', 'Technology'],
          tone: 'educational',
          content_richness: 'high',
        },
      });
      expect(inventory.meta.source_type).toBe('youtube_transcript');
      expect(inventory.hooks).toEqual([]);
      expect(inventory.stories).toEqual([]);
    });

    it('rejects inventory missing meta', () => {
      expect(() => ContentInventory.parse({})).toThrow();
    });

    it('rejects inventory with invalid meta', () => {
      expect(() => ContentInventory.parse({
        meta: {
          source_type: 'invalid_type',
          topics: [],
          tone: 'educational',
          content_richness: 'high',
        },
      })).toThrow();
    });
  });
});

describe('LinkedIn Strategy Schema', () => {
  describe('LinkedInFormat enum', () => {
    it('accepts all valid formats', () => {
      const validFormats = [
        'contrarian', 'story_lesson', 'framework',
        'listicle', 'observation', 'this_vs_that'
      ];
      validFormats.forEach(format => {
        expect(LinkedInFormat.parse(format)).toBe(format);
      });
    });

    it('rejects invalid formats', () => {
      expect(() => LinkedInFormat.parse('blog_post')).toThrow();
    });
  });

  describe('HookSource enum', () => {
    it('accepts all valid hook sources', () => {
      const validSources = [
        'hooks', 'quotable_line', 'story_opening', 'position_claim',
        'question', 'data_point', 'distinction', 'synthesized'
      ];
      validSources.forEach(source => {
        expect(HookSource.parse(source)).toBe(source);
      });
    });
  });

  describe('PostStrength enum', () => {
    it('accepts valid strength levels', () => {
      expect(PostStrength.parse('high')).toBe('high');
      expect(PostStrength.parse('medium')).toBe('medium');
      expect(PostStrength.parse('low')).toBe('low');
    });
  });

  describe('LinkedInStrategyOutput (minimal)', () => {
    it('validates minimal valid output', () => {
      const output = LinkedInStrategyOutput.parse({
        source_summary: 'A summary of the content.',
        total_items_reviewed: 25,
        post_queue: [],
        inventory_quality: 'High quality content with many hooks.',
        top_opportunities: ['Opportunity 1', 'Opportunity 2'],
      });
      expect(output.source_summary).toBe('A summary of the content.');
      expect(output.total_items_reviewed).toBe(25);
      expect(output.post_queue).toEqual([]);
    });

    it('rejects output missing required fields', () => {
      expect(() => LinkedInStrategyOutput.parse({
        source_summary: 'Missing other required fields',
      })).toThrow();
    });

    it('defaults optional arrays to empty', () => {
      const output = LinkedInStrategyOutput.parse({
        source_summary: 'Summary',
        total_items_reviewed: 10,
        post_queue: [],
        inventory_quality: 'Good',
        top_opportunities: ['Opp 1'],
      });
      expect(output.listicle_groups).toEqual([]);
      expect(output.dropped_items).toEqual([]);
      expect(output.gaps).toEqual([]);
    });
  });
});
