import { describe, expect, it } from 'vitest';
import { findPath, nearestWalkable, type Grid } from '../src/engine/pathfinding';
import type { Pt } from '../src/engine/types';

function grid(rows: string[]): Grid {
  return {
    width: rows[0]!.length,
    height: rows.length,
    blocked: (x, y) => y < 0 || y >= rows.length || x < 0 || x >= rows[0]!.length || rows[y]![x] === '#',
  };
}

function adjacentSteps(start: Pt, path: Pt[]): boolean {
  let prev = start;
  for (const p of path) {
    if (Math.abs(p.x - prev.x) + Math.abs(p.y - prev.y) !== 1) return false;
    prev = p;
  }
  return true;
}

const OPEN = ['......', '......', '......', '......', '......', '......'];

describe('findPath', () => {
  it('finds a shortest path on an open grid', () => {
    const path = findPath(grid(OPEN), { x: 0, y: 0 }, { x: 3, y: 2 })!;
    expect(path).toHaveLength(5);
    expect(adjacentSteps({ x: 0, y: 0 }, path)).toBe(true);
    expect(path.at(-1)).toEqual({ x: 3, y: 2 });
  });

  it('detours through the gap in a wall', () => {
    const g = grid(['..#...', '..#...', '..#...', '..#...', '......', '......']);
    const path = findPath(g, { x: 0, y: 0 }, { x: 4, y: 0 })!;
    // down 4, right 4, up 4
    expect(path).toHaveLength(12);
    expect(adjacentSteps({ x: 0, y: 0 }, path)).toBe(true);
    expect(path.some((p) => g.blocked(p.x, p.y))).toBe(false);
  });

  it('returns null when the goal is enclosed', () => {
    const g = grid(['......', '..###.', '..#.#.', '..###.', '......', '......']);
    expect(findPath(g, { x: 0, y: 0 }, { x: 3, y: 2 })).toBeNull();
  });

  it('returns null when the goal is blocked', () => {
    const g = grid(['......', '..#...', '......', '......', '......', '......']);
    expect(findPath(g, { x: 0, y: 0 }, { x: 2, y: 1 })).toBeNull();
  });

  it('returns an empty path when already at the goal', () => {
    expect(findPath(grid(OPEN), { x: 2, y: 2 }, { x: 2, y: 2 })).toEqual([]);
  });
});

describe('nearestWalkable', () => {
  const g = grid(['......', '.###..', '.###..', '.###..', '......', '......']);

  it('returns the target when it is already walkable', () => {
    expect(nearestWalkable(g, { x: 5, y: 5 }, { x: 0, y: 0 })).toEqual({ x: 5, y: 5 });
  });

  it('steps out of a blocked block toward the walker', () => {
    // centre (2,2) is 2 rings from free tiles; nearest free ring tiles include (0,2),(2,0),(4,2),(2,4)
    expect(nearestWalkable(g, { x: 2, y: 2 }, { x: 5, y: 2 })).toEqual({ x: 4, y: 2 });
    expect(nearestWalkable(g, { x: 2, y: 2 }, { x: 2, y: 5 })).toEqual({ x: 2, y: 4 });
  });

  it('returns null when nothing is walkable', () => {
    const solid = grid(['##', '##']);
    expect(nearestWalkable(solid, { x: 0, y: 0 }, { x: 1, y: 1 })).toBeNull();
  });
});
