import { pickTile } from '../engine/iso';
import { nearestWalkable } from '../engine/pathfinding';
import type { Pt } from '../engine/types';
import { buildingHit } from './buildings';
import { depthKey } from './depth';
import { BUILDINGS, GRID, MAP_H, MAP_W, isBlocked, type Building } from './map';

export type Target = { kind: 'building'; building: Building } | { kind: 'tile'; tile: Pt };

const FRONT_TO_BACK = [...BUILDINGS].sort((a, b) => depthKey(b) - depthKey(a));

/** What a click at world point (sx, sy) means. Blocked tiles resolve to the nearest walkable tile. */
export function pickTarget(sx: number, sy: number, from: Pt): Target | null {
  for (const b of FRONT_TO_BACK) if (buildingHit(b, sx, sy)) return { kind: 'building', building: b };
  const t = pickTile(sx, sy);
  if (t.x < 0 || t.y < 0 || t.x >= MAP_W || t.y >= MAP_H) return null;
  if (!isBlocked(t.x, t.y)) return { kind: 'tile', tile: t };
  const near = nearestWalkable(GRID, t, from);
  return near ? { kind: 'tile', tile: near } : null;
}
