import { describe, expect, it } from 'vitest';
import { pickTarget } from '../src/world/picking';
import { BUILDINGS, DECOR, isBlocked } from '../src/world/map';
import { tileToScreen } from '../src/engine/iso';

const centre = (x: number, y: number) => {
  const t = tileToScreen(x, y);
  return { sx: t.sx, sy: t.sy + 8 };
};

describe('pickTarget', () => {
  const from = { x: 17, y: 14 };

  it('picks a building from its roof', () => {
    const vric = BUILDINGS.find((b) => b.id === 'vric')!;
    const t = tileToScreen(vric.x + 1.5, vric.y + 1.5);
    const hit = pickTarget(t.sx, t.sy - 60, from);
    expect(hit).toEqual({ kind: 'building', building: vric });
  });

  it('picks the plaza tile under the pointer', () => {
    const p = centre(12, 13);
    expect(pickTarget(p.sx, p.sy, from)).toEqual({ kind: 'tile', tile: { x: 12, y: 13 } });
  });

  it('blocked tile resolves to a nearby walkable tile', () => {
    const tree = DECOR.find((d) => d.kind === 'tree' && d.x > 1 && d.y > 1 && d.x < 20 && d.y < 20)!;
    const p = centre(tree.x, tree.y);
    const hit = pickTarget(p.sx, p.sy + 4, from);
    expect(hit?.kind).toBe('tile');
    if (hit?.kind !== 'tile') return;
    expect(isBlocked(hit.tile.x, hit.tile.y)).toBe(false);
    expect(Math.abs(hit.tile.x - tree.x) + Math.abs(hit.tile.y - tree.y)).toBeLessThanOrEqual(2);
  });

  it('returns null outside the map', () => {
    expect(pickTarget(5000, 5000, from)).toBeNull();
    expect(pickTarget(-5000, 100, from)).toBeNull();
  });
});
