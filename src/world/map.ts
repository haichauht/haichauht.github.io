import { findPath, type Grid } from '../engine/pathfinding';
import type { Pt } from '../engine/types';
import type { BuildingKind, ProjectId } from '../content/types';

export const MAP_W = 22;
export const MAP_H = 22;

export type Building = {
  id: ProjectId | 'home';
  kind: BuildingKind;
  x: number;
  y: number;
  size: number;
  door: Pt;
  label: string;
};

export const BUILDINGS: Building[] = [
  { id: 'vivi', kind: 'showroom', x: 9, y: 9, size: 4, door: { x: 11, y: 13 }, label: 'ViVi' },
  { id: 'ir', kind: 'court', x: 2, y: 6, size: 3, door: { x: 5, y: 7 }, label: 'IR' },
  { id: 'vric', kind: 'tower', x: 6, y: 2, size: 3, door: { x: 7, y: 5 }, label: 'VRIC' },
  { id: 'gsoft', kind: 'office', x: 4, y: 14, size: 3, door: { x: 7, y: 15 }, label: 'GSoft' },
  { id: 'labs', kind: 'control', x: 14, y: 4, size: 3, door: { x: 15, y: 7 }, label: 'Applied AI Labs' },
  { id: 'viquad', kind: 'library', x: 10, y: 16, size: 3, door: { x: 13, y: 17 }, label: 'ViQuAD' },
  { id: 'home', kind: 'home', x: 16, y: 10, size: 3, door: { x: 17, y: 13 }, label: 'Chau’s Home' },
];

export const SPAWN: Pt = { x: 17, y: 14 };

export type TileKind = 'grass' | 'path' | 'plaza' | 'water';

export type Decor = { kind: 'tree' | 'lamp' | 'flowers' | 'bench'; x: number; y: number };

const inBounds = (x: number, y: number) => x >= 0 && y >= 0 && x < MAP_W && y < MAP_H;

export function buildingAt(x: number, y: number): Building | null {
  for (const b of BUILDINGS) {
    if (x >= b.x && x < b.x + b.size && y >= b.y && y < b.y + b.size) return b;
  }
  return null;
}

function isWater(x: number, y: number): boolean {
  if (x === 0 || y === 0 || x === MAP_W - 1 || y === MAP_H - 1) return true;
  return x >= 16 && x <= 19 && y >= 16 && y <= 19;
}

function isPlaza(x: number, y: number): boolean {
  return x >= 8 && x <= 13 && y >= 8 && y <= 13 && buildingAt(x, y) === null;
}

// ---- tiles -------------------------------------------------------------
const tiles: TileKind[][] = [];
for (let y = 0; y < MAP_H; y++) {
  const row: TileKind[] = [];
  for (let x = 0; x < MAP_W; x++) row.push(isWater(x, y) ? 'water' : isPlaza(x, y) ? 'plaza' : 'grass');
  tiles.push(row);
}

const carveGrid: Grid = {
  width: MAP_W,
  height: MAP_H,
  blocked: (x, y) => !inBounds(x, y) || isWater(x, y) || buildingAt(x, y) !== null,
};

const PLAZA_GOAL: Pt = { x: 11, y: 13 };
for (const b of BUILDINGS) {
  if (isPlaza(b.door.x, b.door.y)) continue;
  const route = [b.door, ...(findPath(carveGrid, b.door, PLAZA_GOAL) ?? [])];
  for (const p of route) {
    if (tiles[p.y]![p.x] === 'plaza') break;
    tiles[p.y]![p.x] = 'path';
  }
}
// A short walkway from the home door to the spawn tile.
tiles[SPAWN.y]![SPAWN.x] = 'path';

export function tileAt(x: number, y: number): TileKind {
  return inBounds(x, y) ? tiles[y]![x]! : 'water';
}

// ---- decor -------------------------------------------------------------
const CANDIDATES: Decor[] = [];
// trees along the inner shore
for (let i = 1; i <= 20; i += 2) {
  CANDIDATES.push({ kind: 'tree', x: i, y: 1 }, { kind: 'tree', x: 1, y: i });
  CANDIDATES.push({ kind: 'tree', x: 20, y: i }, { kind: 'tree', x: i, y: 20 });
}
// clusters between buildings
for (const [x, y] of [
  [10, 3], [11, 4], [12, 2], [3, 11], [2, 12], [4, 12], [19, 7], [20, 4], [7, 19], [8, 18],
  [14, 19], [15, 18], [5, 4], [3, 3], [18, 3], [16, 2], [9, 6], [3, 18], [6, 11], [19, 14],
] as const) {
  CANDIDATES.push({ kind: 'tree', x, y });
}
for (const [x, y] of [[7, 7], [14, 7], [7, 14], [14, 14], [7, 10], [14, 11]] as const) {
  CANDIDATES.push({ kind: 'lamp', x, y });
}
CANDIDATES.push({ kind: 'bench', x: 12, y: 7 }, { kind: 'bench', x: 9, y: 14 });
for (const [x, y] of [[19, 10], [19, 11], [19, 12], [15, 11], [15, 12], [16, 14], [18, 14]] as const) {
  CANDIDATES.push({ kind: 'flowers', x, y });
}

const doorKeys = new Set(BUILDINGS.map((b) => `${b.door.x},${b.door.y}`));
const taken = new Set<string>();

export const DECOR: Decor[] = CANDIDATES.filter((d) => {
  const k = `${d.x},${d.y}`;
  if (taken.has(k) || !inBounds(d.x, d.y) || isWater(d.x, d.y) || buildingAt(d.x, d.y)) return false;
  if (d.kind !== 'flowers') {
    const t = tileAt(d.x, d.y);
    if (t === 'path' || t === 'plaza' || doorKeys.has(k) || (d.x === SPAWN.x && d.y === SPAWN.y)) return false;
  }
  taken.add(k);
  return true;
});

const blockingDecor = new Set(DECOR.filter((d) => d.kind !== 'flowers').map((d) => `${d.x},${d.y}`));

function isObstacle(x: number, y: number): boolean {
  if (!inBounds(x, y) || isWater(x, y) || buildingAt(x, y)) return true;
  return blockingDecor.has(`${x},${y}`);
}

// Tiles walled in by trees and water are treated as blocked, so clicks never resolve into them.
const reachable = new Set<string>([`${SPAWN.x},${SPAWN.y}`]);
for (const queue: Pt[] = [SPAWN]; queue.length > 0; ) {
  const p = queue.shift()!;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
    const n = { x: p.x + dx, y: p.y + dy };
    const k = `${n.x},${n.y}`;
    if (!reachable.has(k) && !isObstacle(n.x, n.y)) {
      reachable.add(k);
      queue.push(n);
    }
  }
}

export function isBlocked(x: number, y: number): boolean {
  return isObstacle(x, y) || !reachable.has(`${x},${y}`);
}

export const GRID: Grid = { width: MAP_W, height: MAP_H, blocked: isBlocked };
