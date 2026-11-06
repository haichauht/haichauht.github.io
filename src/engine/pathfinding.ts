import type { Pt } from './types';

export type Grid = {
  width: number;
  height: number;
  /** True for impassable tiles. Callers must treat out-of-bounds as blocked. */
  blocked(x: number, y: number): boolean;
};

const DIRS: readonly Pt[] = [
  { x: 1, y: 0 },
  { x: -1, y: 0 },
  { x: 0, y: 1 },
  { x: 0, y: -1 },
];

function isFree(grid: Grid, x: number, y: number): boolean {
  return x >= 0 && y >= 0 && x < grid.width && y < grid.height && !grid.blocked(x, y);
}

const manhattan = (a: Pt, b: Pt) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

/**
 * 4-neighbour A*. The result excludes `start` and includes `goal`.
 * Returns [] when start equals goal, null when the goal is blocked or unreachable.
 */
export function findPath(grid: Grid, start: Pt, goal: Pt): Pt[] | null {
  if (start.x === goal.x && start.y === goal.y) return [];
  if (!isFree(grid, goal.x, goal.y)) return null;

  const key = (x: number, y: number) => y * grid.width + x;
  const g = new Map<number, number>([[key(start.x, start.y), 0]]);
  const came = new Map<number, number>();
  const closed = new Set<number>();
  const open: { k: number; x: number; y: number; f: number }[] = [
    { k: key(start.x, start.y), x: start.x, y: start.y, f: manhattan(start, goal) },
  ];

  while (open.length > 0) {
    let best = 0;
    for (let i = 1; i < open.length; i++) if (open[i]!.f < open[best]!.f) best = i;
    const cur = open.splice(best, 1)[0]!;
    if (closed.has(cur.k)) continue;
    if (cur.x === goal.x && cur.y === goal.y) {
      const path: Pt[] = [];
      let k: number | undefined = cur.k;
      const startKey = key(start.x, start.y);
      while (k !== undefined && k !== startKey) {
        path.push({ x: k % grid.width, y: Math.floor(k / grid.width) });
        k = came.get(k);
      }
      return path.reverse();
    }
    closed.add(cur.k);
    const gCur = g.get(cur.k)!;
    for (const d of DIRS) {
      const nx = cur.x + d.x;
      const ny = cur.y + d.y;
      if (!isFree(grid, nx, ny)) continue;
      const nk = key(nx, ny);
      if (closed.has(nk)) continue;
      const ng = gCur + 1;
      if (ng < (g.get(nk) ?? Infinity)) {
        g.set(nk, ng);
        came.set(nk, cur.k);
        open.push({ k: nk, x: nx, y: ny, f: ng + manhattan({ x: nx, y: ny }, goal) });
      }
    }
  }
  return null;
}

/**
 * Nearest walkable tile to `target` by Manhattan ring; ties go to the tile closest to `from`.
 */
export function nearestWalkable(grid: Grid, target: Pt, from: Pt): Pt | null {
  const maxRing = grid.width + grid.height;
  for (let d = 0; d <= maxRing; d++) {
    let best: Pt | null = null;
    let bestDist = Infinity;
    for (let dx = -d; dx <= d; dx++) {
      const rest = d - Math.abs(dx);
      for (const dy of rest === 0 ? [0] : [-rest, rest]) {
        const p = { x: target.x + dx, y: target.y + dy };
        if (!isFree(grid, p.x, p.y)) continue;
        const dist = manhattan(p, from);
        if (dist < bestDist) {
          best = p;
          bestDist = dist;
        }
      }
    }
    if (best) return best;
  }
  return null;
}
