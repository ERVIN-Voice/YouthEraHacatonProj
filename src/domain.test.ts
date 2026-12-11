import { describe, expect, it } from 'vitest';
import {
  addActionCount,
  pathwayForChoice,
  readActionCount,
  sanitizeActionCount,
  selfReportedActionRate,
} from './domain';

describe('QADAM route logic', () => {
  it('maps each safe choice to its own learning route', () => {
    expect(pathwayForChoice('compare')).toBe('analyst');
    expect(pathwayForChoice('inspect')).toBe('instrumentation');
    expect(pathwayForChoice('coordinate')).toBe('safety');
  });

  it('does not invent a route for an unknown choice', () => {
    expect(pathwayForChoice('unknown')).toBeNull();
    expect(pathwayForChoice('')).toBeNull();
  });
});

describe('local, self-reported action counter', () => {
  it('accepts only safe, non-negative integer values', () => {
    expect(sanitizeActionCount(2)).toBe(2);
    expect(sanitizeActionCount(-1)).toBe(0);
    expect(sanitizeActionCount(1.5)).toBe(0);
    expect(sanitizeActionCount('not a number')).toBe(0);
    expect(sanitizeActionCount(Number.MAX_SAFE_INTEGER + 1)).toBe(0);
  });

  it('handles empty and corrupted browser storage without breaking the app', () => {
    expect(readActionCount(null)).toBe(0);
    expect(readActionCount('')).toBe(0);
    expect(readActionCount('{bad json')).toBe(0);
    expect(readActionCount('3')).toBe(3);
  });

  it('increments up to a safe cap', () => {
    expect(addActionCount(2)).toBe(3);
    expect(addActionCount(-3)).toBe(1);
    expect(addActionCount(1_000_000)).toBe(1_000_000);
  });

  it('does not show a pilot rate for an empty sample', () => {
    expect(selfReportedActionRate(0, 0)).toBeNull();
    expect(selfReportedActionRate(3, 5)).toBe(60);
    expect(selfReportedActionRate(9, 5)).toBe(100);
  });
});
