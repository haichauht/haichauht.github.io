import type { Pt } from './types';

export const TILE_W = 32;
export const TILE_H = 16;
const HW = TILE_W / 2;
const HH = TILE_H / 2;

/** Screen position of a tile's top vertex. */
export function tileToScreen(x: number, y: number): { sx: number; sy: number } {
  return { sx: (x - y) * HW, sy: (x + y) * HH };
}

/** Fractional tile coordinates under a screen point. */
export function screenToTile(sx: number, sy: number): Pt {
  const a = sx / HW;
  const b = sy / HH;
  return { x: (a + b) / 2, y: (b - a) / 2 };
}

/** Integer tile containing a screen point. */
export function pickTile(sx: number, sy: number): Pt {
  const t = screenToTile(sx, sy);
  return { x: Math.floor(t.x), y: Math.floor(t.y) };
}
