import { describe, expect, it } from 'vitest';
import { compareDepth, depthKey } from '../src/world/depth';
import { buildingHit, BUILDING_HEIGHT } from '../src/world/buildings';
import { BUILDINGS } from '../src/world/map';
import { tileToScreen } from '../src/engine/iso';

const vivi = { x: 9, y: 9, size: 4 };
const order = (tile: { x: number; y: number }) => Math.sign(compareDepth(vivi, tile));

describe('depth ordering', () => {
  it('uses the front corner for buildings and the tile sum for single tiles', () => {
    expect(depthKey(vivi)).toBe(21);
    expect(depthKey({ x: 3, y: 4 })).toBe(7);
  });

  it('draws tiles behind the building first and tiles in front after it', () => {
    // negative = building first (tile drawn after, in front); positive = tile first (behind)
    expect(order({ x: 8, y: 11 })).toBe(1);
    expect(order({ x: 13, y: 10 })).toBe(-1);
    expect(order({ x: 8, y: 13 })).toBe(-1);
    expect(order({ x: 13, y: 8 })).toBe(-1);
    expect(order({ x: 12, y: 8 })).toBe(1);
    expect(order({ x: 11, y: 13 })).toBe(-1);
  });
});

describe('buildingHit', () => {
  const vric = BUILDINGS.find((b) => b.id === 'vric')!;
  const centre = tileToScreen(vric.x + vric.size / 2, vric.y + vric.size / 2);

  it('hits the roof of a tall building', () => {
    expect(BUILDING_HEIGHT.tower).toBe(64);
    expect(buildingHit(vric, centre.sx, centre.sy - 60)).toBe(true);
  });

  it('misses grass two tiles away', () => {
    const grass = tileToScreen(vric.x + vric.size + 2, vric.y + vric.size + 2);
    expect(buildingHit(vric, grass.sx, grass.sy + 8)).toBe(false);
  });
});
