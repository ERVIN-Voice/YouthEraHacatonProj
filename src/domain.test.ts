import { describe, expect, it } from 'vitest';
import {
  addActionCount,
  filterOpportunities,
  readActionCount,
  sanitizeActionCount,
  toggleInterest,
  type InterestId,
} from './domain';

const sample = [
  { id: 'robotics', tags: ['build', 'digital'] as InterestId[] },
  { id: 'biology', tags: ['science'] as InterestId[] },
  { id: 'proficenter', tags: ['build', 'science'] as InterestId[], featured: true },
];

describe('local opportunity matching', () => {
  it('shows every local route before interests are selected', () => {
    expect(filterOpportunities(sample, []).map((item) => item.id)).toEqual(['robotics', 'biology', 'proficenter']);
  });

  it('matches selected interests and keeps the local career event visible', () => {
    expect(filterOpportunities(sample, ['science']).map((item) => item.id)).toEqual(['biology', 'proficenter']);
  });

  it('supports selecting and unselecting multiple interests', () => {
    expect(toggleInterest(['build'], 'science')).toEqual(['build', 'science']);
    expect(toggleInterest(['build', 'science'], 'build')).toEqual(['science']);
  });
});

describe('local, self-reported action counter', () => {
  it('accepts only safe non-negative integers', () => {
    expect(sanitizeActionCount(2)).toBe(2);
    expect(sanitizeActionCount(-1)).toBe(0);
    expect(sanitizeActionCount(1.5)).toBe(0);
    expect(sanitizeActionCount('not a number')).toBe(0);
  });

  it('handles empty or corrupted browser storage', () => {
    expect(readActionCount(null)).toBe(0);
    expect(readActionCount('')).toBe(0);
    expect(readActionCount('{bad json')).toBe(0);
    expect(readActionCount('3')).toBe(3);
  });

  it('increments safely and clamps extreme values', () => {
    expect(addActionCount(2)).toBe(3);
    expect(addActionCount(-3)).toBe(1);
    expect(addActionCount(1_000_000)).toBe(1_000_000);
  });
});
