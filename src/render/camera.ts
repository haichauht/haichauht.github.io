import type { Pt } from '../engine/types';

export type Bounds = { minX: number; minY: number; w: number; h: number };

/**
 * Clamp a camera centre so the world stays in view. `insetX` world px on the right are covered
 * (e.g. by a side panel), so the map is centred in — and pans within — the remaining area.
 */
export function clampCamera(p: Pt, view: { w: number; h: number }, insetX: number, b: Bounds): Pt {
  const avail = view.w - insetX;
  const x =
    avail >= b.w
      ? b.minX + b.w / 2 + insetX / 2
      : Math.min(Math.max(p.x, b.minX + view.w / 2), b.minX + b.w - avail + view.w / 2);
  const y = view.h >= b.h ? b.minY + b.h / 2 : Math.min(Math.max(p.y, b.minY + view.h / 2), b.minY + b.h - view.h / 2);
  return { x, y };
}
