import { describe, expect, it } from 'vitest';
import { chooseBubblePlacement, type Rect } from '../src/ui/placement';

const r = (x: number, y: number, w: number, h: number): Rect => ({ x, y, w, h });

describe('chooseBubblePlacement', () => {
  const above = r(100, 100, 200, 60);
  const below = r(100, 260, 200, 60);

  it('stays above the head when nothing is in the way', () => {
    expect(chooseBubblePlacement(above, below, [r(500, 100, 100, 40)])).toBe('above');
  });

  it('flips below when a label overlaps the space above', () => {
    expect(chooseBubblePlacement(above, below, [r(250, 130, 120, 40)])).toBe('below');
  });

  it('stays above when both spots are blocked but above overlaps less', () => {
    const obstacles = [r(290, 150, 50, 20), r(100, 260, 200, 60)];
    expect(chooseBubblePlacement(above, below, obstacles)).toBe('above');
  });

  it('treats touching edges as no overlap', () => {
    expect(chooseBubblePlacement(above, below, [r(300, 100, 50, 60)])).toBe('above');
  });
});
