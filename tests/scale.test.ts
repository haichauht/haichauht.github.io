import { describe, expect, it } from 'vitest';
import { computeScale } from '../src/render/scale';

const world = { w: 736, h: 472 };

describe('computeScale', () => {
  it('uses 2 CSS px per art pixel on a laptop', () => {
    expect(computeScale(1440, 900, 1, world)).toBe(2);
  });

  it('phone portrait scale', () => {
    expect(computeScale(390, 844, 3, world)).toBe(3);
  });

  it('grows on large screens when the whole map still fits', () => {
    expect(computeScale(2560, 1440, 1, world)).toBe(3);
  });

  it('rounds fractional device ratios to whole device pixels', () => {
    expect(computeScale(1366, 768, 1.25, world)).toBe(3);
  });

  it('uses 1 CSS px on small phones', () => {
    expect(computeScale(320, 568, 2, world)).toBe(2);
  });
});
