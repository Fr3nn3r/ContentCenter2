import { describe, it, expect } from 'vitest';
import { cn } from '../utils';

describe('cn (className utility)', () => {
  describe('basic class merging', () => {
    it('merges multiple class strings', () => {
      expect(cn('foo', 'bar')).toBe('foo bar');
    });

    it('handles single class', () => {
      expect(cn('foo')).toBe('foo');
    });

    it('handles empty input', () => {
      expect(cn()).toBe('');
    });
  });

  describe('conditional classes', () => {
    it('handles boolean conditions', () => {
      expect(cn('foo', true && 'bar')).toBe('foo bar');
      expect(cn('foo', false && 'bar')).toBe('foo');
    });

    it('handles undefined values', () => {
      expect(cn('foo', undefined, 'bar')).toBe('foo bar');
    });

    it('handles null values', () => {
      expect(cn('foo', null, 'bar')).toBe('foo bar');
    });

    it('handles object syntax', () => {
      expect(cn({ foo: true, bar: false })).toBe('foo');
      expect(cn({ foo: true, bar: true })).toBe('foo bar');
    });
  });

  describe('tailwind merge behavior', () => {
    it('merges conflicting tailwind classes (later wins)', () => {
      expect(cn('p-4', 'p-2')).toBe('p-2');
    });

    it('merges conflicting text colors', () => {
      expect(cn('text-red-500', 'text-blue-500')).toBe('text-blue-500');
    });

    it('merges conflicting background colors', () => {
      expect(cn('bg-red-500', 'bg-blue-500')).toBe('bg-blue-500');
    });

    it('keeps non-conflicting classes', () => {
      expect(cn('p-4', 'm-2')).toBe('p-4 m-2');
    });

    it('merges padding variants correctly', () => {
      expect(cn('px-4', 'py-2', 'p-6')).toBe('p-6');
    });

    it('handles responsive prefixes', () => {
      expect(cn('md:p-4', 'md:p-2')).toBe('md:p-2');
    });

    it('keeps different breakpoint values', () => {
      expect(cn('p-4', 'md:p-2')).toBe('p-4 md:p-2');
    });
  });

  describe('array inputs', () => {
    it('handles array of classes', () => {
      expect(cn(['foo', 'bar'])).toBe('foo bar');
    });

    it('handles nested arrays', () => {
      expect(cn(['foo', ['bar', 'baz']])).toBe('foo bar baz');
    });
  });

  describe('complex combinations', () => {
    it('handles real-world button example', () => {
      const baseClasses = 'px-4 py-2 rounded';
      const variantClasses = 'bg-blue-500 text-white';
      const sizeClasses = 'text-sm';
      expect(cn(baseClasses, variantClasses, sizeClasses)).toBe('px-4 py-2 rounded bg-blue-500 text-white text-sm');
    });

    it('handles conditional variant override', () => {
      const base = 'bg-gray-100';
      const isPrimary = true;
      expect(cn(base, isPrimary && 'bg-blue-500')).toBe('bg-blue-500');
    });
  });
});
