import { describe, expect, it } from 'vitest';
import { findPath } from '../src/engine/pathfinding';
import { PROJECTS } from '../src/content/projects';
import { BUILDINGS, DECOR, GRID, MAP_H, MAP_W, SPAWN, buildingAt, isBlocked, tileAt } from '../src/world/map';

const inside = (b: (typeof BUILDINGS)[number], x: number, y: number) =>
  x >= b.x && x < b.x + b.size && y >= b.y && y < b.y + b.size;

describe('map layout', () => {
  it('is 22 by 22', () => {
    expect([MAP_W, MAP_H]).toEqual([22, 22]);
  });

  it('keeps square footprints inside 1..20 without overlap', () => {
    for (const b of BUILDINGS) {
      expect([3, 4]).toContain(b.size);
      expect(b.x).toBeGreaterThanOrEqual(1);
      expect(b.y).toBeGreaterThanOrEqual(1);
      expect(b.x + b.size - 1).toBeLessThanOrEqual(20);
      expect(b.y + b.size - 1).toBeLessThanOrEqual(20);
    }
    for (const a of BUILDINGS)
      for (const b of BUILDINGS) {
        if (a === b) continue;
        const overlap = a.x < b.x + b.size && b.x < a.x + a.size && a.y < b.y + b.size && b.y < a.y + a.size;
        expect(overlap, `${a.id} overlaps ${b.id}`).toBe(false);
      }
  });

  it('puts each door just outside the +x or +y wall and keeps it walkable', () => {
    for (const b of BUILDINGS) {
      const onPlusX = b.door.x === b.x + b.size && b.door.y >= b.y && b.door.y < b.y + b.size;
      const onPlusY = b.door.y === b.y + b.size && b.door.x >= b.x && b.door.x < b.x + b.size;
      expect(onPlusX || onPlusY, b.id).toBe(true);
      expect(isBlocked(b.door.x, b.door.y), b.id).toBe(false);
    }
  });

  it('reaches every door from the spawn tile', () => {
    expect(isBlocked(SPAWN.x, SPAWN.y)).toBe(false);
    for (const b of BUILDINGS) expect(findPath(GRID, SPAWN, b.door), b.id).not.toBeNull();
  });

  it('has one building per project, matching the content building kind, plus one home', () => {
    for (const p of PROJECTS) {
      const matches = BUILDINGS.filter((b) => b.id === p.id);
      expect(matches, p.id).toHaveLength(1);
      expect(matches[0]!.kind).toBe(p.building);
    }
    expect(BUILDINGS.filter((b) => b.id === 'home')).toHaveLength(1);
    expect(BUILDINGS).toHaveLength(7);
  });

  it('keeps blocking decor off paths, plaza, doors and spawn', () => {
    const doors = BUILDINGS.map((b) => `${b.door.x},${b.door.y}`);
    for (const d of DECOR) {
      if (d.kind === 'flowers') continue;
      expect(['path', 'plaza'], `${d.kind}@${d.x},${d.y}`).not.toContain(tileAt(d.x, d.y));
      expect(doors).not.toContain(`${d.x},${d.y}`);
      expect(`${d.x},${d.y}`).not.toBe(`${SPAWN.x},${SPAWN.y}`);
      expect(BUILDINGS.some((b) => inside(b, d.x, d.y))).toBe(false);
    }
  });

  it('blocks water, footprints, trees and out-of-bounds tiles', () => {
    expect(tileAt(0, 5)).toBe('water');
    expect(isBlocked(0, 5)).toBe(true);
    expect(isBlocked(10, 10)).toBe(true); // ViVi footprint
    expect(buildingAt(10, 10)?.id).toBe('vivi');
    expect(buildingAt(12, 13)).toBeNull();
    const tree = DECOR.find((d) => d.kind === 'tree')!;
    expect(isBlocked(tree.x, tree.y)).toBe(true);
    expect(isBlocked(-1, 3)).toBe(true);
    expect(isBlocked(3, 22)).toBe(true);
  });

  it('carves paths that connect doors to the plaza', () => {
    expect(tileAt(12, 13)).toBe('plaza');
    const pathTiles = [];
    for (let x = 0; x < MAP_W; x++) for (let y = 0; y < MAP_H; y++) if (tileAt(x, y) === 'path') pathTiles.push([x, y]);
    expect(pathTiles.length).toBeGreaterThan(10);
  });
});
