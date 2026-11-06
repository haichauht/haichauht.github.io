import { describe, expect, it } from 'vitest';
import { SEA_NOTES } from '../src/world/sea';
import { WORLD_BOUNDS } from '../src/render/renderer';
import { parseSprite } from '../src/engine/pixels';
import { BOAT, BUOY, CAP, LIGHTHOUSE } from '../src/world/sprites';

describe('sea decorations', () => {
  it('has four CV notes', () => {
    expect(SEA_NOTES.map((n) => n.id)).toEqual(['cohort', 'open', 'degree', 'stack']);
    for (const n of SEA_NOTES) {
      expect(n.title.length && n.text.length).toBeTruthy();
      expect(n.h).toBeGreaterThan(0);
    }
  });

  it('places every note in the sea inside the world bounds', () => {
    for (const n of SEA_NOTES) {
      expect(n.x).toBeGreaterThan(WORLD_BOUNDS.minX);
      expect(n.x).toBeLessThan(WORLD_BOUNDS.minX + WORLD_BOUNDS.w);
      expect(n.y).toBeGreaterThan(WORLD_BOUNDS.minY);
      expect(n.y).toBeLessThan(WORLD_BOUNDS.minY + WORLD_BOUNDS.h);
      // outside the island diamond (centre (0,176), half-diagonals 352 × 176)
      expect(Math.abs(n.x) / 352 + Math.abs(n.y - 176) / 176, n.id).toBeGreaterThan(1.1);
    }
  });

  it('keeps notes apart', () => {
    for (const a of SEA_NOTES)
      for (const b of SEA_NOTES) if (a !== b) expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(150);
  });

  it('has valid sea sprites', () => {
    for (const rows of [BOAT, BUOY, CAP, LIGHTHOUSE]) expect(() => parseSprite(rows)).not.toThrow();
  });
});
