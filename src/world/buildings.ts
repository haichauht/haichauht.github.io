import { pickTile, tileToScreen } from '../engine/iso';
import { PALETTE, makeSprite } from '../engine/pixels';
import type { Pt } from '../engine/types';
import type { BuildingKind } from '../content/types';
import type { Building } from './map';
import { CAR, PAPERS } from './sprites';

/** Total height in art pixels, including any pitched roof (used for hit testing). */
export const BUILDING_HEIGHT: Record<BuildingKind, number> = {
  home: 28,
  showroom: 30,
  control: 34,
  tower: 64,
  office: 40,
  library: 36,
  court: 34,
};

const ROOF_PITCH: Partial<Record<BuildingKind, number>> = { home: 12, library: 12 };

type Style = { left: string; right: string; roof: string; roofDark?: string; window: string };

const STYLE: Record<BuildingKind, Style> = {
  home: { left: '#f3d9a4', right: '#d4ac72', roof: '#e0525b', roofDark: '#a8343f', window: PALETTE.c! },
  showroom: { left: PALETTE.c!, right: PALETTE.C!, roof: '#eef1f7', window: '#ffffff' },
  control: { left: '#a3a9bd', right: '#5e6378', roof: '#474c63', window: '#7cf29a' },
  tower: { left: PALETTE.v!, right: PALETTE.V!, roof: '#d7c2ee', window: '#fff1a8' },
  office: { left: '#eadfc4', right: '#c9b48e', roof: '#7a8fa6', window: PALETTE.C! },
  library: { left: '#d0764f', right: '#9c4f33', roof: '#8a5a33', roofDark: '#5e3a22', window: '#fff1a8' },
  court: { left: '#fff8e7', right: '#d8cfba', roof: '#bfb395', window: '#8e8370' },
};

const INK = PALETTE.k!;
const HIGHLIGHT = '#ffe066';

// ---- crisp raster helpers (no anti-aliasing) ---------------------------

export function fillPolygon(ctx: CanvasRenderingContext2D, pts: Pt[], color: string): void {
  ctx.fillStyle = color;
  const ys = pts.map((p) => p.y);
  const minY = Math.floor(Math.min(...ys));
  const maxY = Math.ceil(Math.max(...ys));
  for (let y = minY; y < maxY; y++) {
    const sy = y + 0.5;
    const xs: number[] = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i]!;
      const b = pts[(i + 1) % pts.length]!;
      if ((a.y <= sy && b.y > sy) || (b.y <= sy && a.y > sy)) {
        xs.push(a.x + ((sy - a.y) / (b.y - a.y)) * (b.x - a.x));
      }
    }
    xs.sort((p, q) => p - q);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      const x0 = Math.round(xs[i]!);
      const x1 = Math.round(xs[i + 1]!);
      if (x1 > x0) ctx.fillRect(x0, y, x1 - x0, 1);
    }
  }
}

export function line(ctx: CanvasRenderingContext2D, a: Pt, b: Pt, color: string): void {
  ctx.fillStyle = color;
  let x0 = Math.round(a.x);
  let y0 = Math.round(a.y);
  const x1 = Math.round(b.x);
  const y1 = Math.round(b.y);
  const dx = Math.abs(x1 - x0);
  const dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  for (;;) {
    ctx.fillRect(x0, y0, 1, 1);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) {
      err += dy;
      x0 += sx;
    }
    if (e2 <= dx) {
      err += dx;
      y0 += sy;
    }
  }
}

const lerp = (a: Pt, b: Pt, t: number): Pt => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
const up = (p: Pt, h: number): Pt => ({ x: p.x, y: p.y - h });

type Corners = { top: Pt; right: Pt; bottom: Pt; left: Pt };

function corners(b: Building, ox: number, oy: number): Corners {
  const at = (x: number, y: number) => {
    const s = tileToScreen(x, y);
    return { x: s.sx + ox, y: s.sy + oy };
  };
  return {
    top: at(b.x, b.y),
    right: at(b.x + b.size, b.y),
    bottom: at(b.x + b.size, b.y + b.size),
    left: at(b.x, b.y + b.size),
  };
}

/** A quad on the +y (left, from left→bottom corner) or +x (right, bottom→right corner) wall. */
function wallQuad(c: Corners, wall: 'left' | 'right', u0: number, u1: number, v0: number, v1: number): Pt[] {
  const [a, b] = wall === 'left' ? [c.left, c.bottom] : [c.bottom, c.right];
  const p0 = lerp(a, b, u0);
  const p1 = lerp(a, b, u1);
  return [up(p0, v0), up(p1, v0), up(p1, v1), up(p0, v1)];
}

function windowRow(ctx: CanvasRenderingContext2D, c: Corners, wall: 'left' | 'right', size: number, v0: number, v1: number, color: string, skip = -1) {
  for (let i = 0; i < size; i++) {
    if (i === skip) continue;
    const u = (i + 0.5) / size;
    fillPolygon(ctx, wallQuad(c, wall, u - 0.17, u + 0.17, v0, v1), INK);
    fillPolygon(ctx, wallQuad(c, wall, u - 0.13, u + 0.13, v0 + 1, v1 - 1), color);
  }
}

function doorSlot(b: Building): { wall: 'left' | 'right'; index: number } {
  if (b.door.y === b.y + b.size) return { wall: 'left', index: b.door.x - b.x };
  return { wall: 'right', index: b.y + b.size - 1 - b.door.y };
}

function drawSprite(ctx: CanvasRenderingContext2D, rows: string[], cx: number, bottom: number) {
  const s = makeSprite(rows);
  ctx.drawImage(s, Math.round(cx - s.width / 2), Math.round(bottom - s.height));
}

/**
 * Draw a building with its top-left world origin offset by (ox, oy) in buffer pixels.
 */
export function drawBuilding(
  ctx: CanvasRenderingContext2D,
  b: Building,
  ox: number,
  oy: number,
  highlighted: boolean,
  timeMs = 0,
): void {
  const st = STYLE[b.kind];
  const c = corners(b, ox, oy);
  const pitch = ROOF_PITCH[b.kind] ?? 0;
  const H = BUILDING_HEIGHT[b.kind] - pitch;
  const edge = highlighted ? HIGHLIGHT : INK;

  // shadow on the ground
  fillPolygon(ctx, [c.left, c.bottom, { x: c.bottom.x + 6, y: c.bottom.y + 3 }, { x: c.left.x + 6, y: c.left.y + 3 }], 'rgba(29,27,46,0.18)');

  // walls
  fillPolygon(ctx, [c.left, c.bottom, up(c.bottom, H), up(c.left, H)], st.left);
  fillPolygon(ctx, [c.bottom, c.right, up(c.right, H), up(c.bottom, H)], st.right);

  // per-kind wall details
  const door = doorSlot(b);
  const n = b.size;
  switch (b.kind) {
    case 'showroom': {
      for (const wall of ['left', 'right'] as const) {
        for (let i = 0; i <= n; i++) {
          const q = wallQuad(c, wall, i / n, i / n + 0.02, 0, H - 6);
          line(ctx, q[0]!, q[3]!, '#ffffff');
        }
        fillPolygon(ctx, wallQuad(c, wall, 0, 1, H - 6, H), '#3d5aa8');
      }
      const mid = lerp(c.left, c.bottom, 0.3);
      drawSprite(ctx, CAR, mid.x, mid.y - 2);
      break;
    }
    case 'control': {
      windowRow(ctx, c, 'left', n, 6, 26, st.window, door.wall === 'left' ? door.index : -1);
      windowRow(ctx, c, 'right', n, 6, 26, st.window, door.wall === 'right' ? door.index : -1);
      // chart line across the screens
      const a = lerp(up(c.left, 12), up(c.bottom, 20), 0.1);
      const m = lerp(up(c.left, 18), up(c.bottom, 12), 0.5);
      const z = lerp(up(c.left, 10), up(c.bottom, 24), 0.9);
      line(ctx, a, m, '#1d1b2e');
      line(ctx, m, z, '#1d1b2e');
      break;
    }
    case 'tower': {
      for (let v = 8; v < H - 6; v += 14) {
        windowRow(ctx, c, 'left', n, v, v + 8, st.window, v === 8 && door.wall === 'left' ? door.index : -1);
        windowRow(ctx, c, 'right', n, v, v + 8, st.window, v === 8 && door.wall === 'right' ? door.index : -1);
      }
      break;
    }
    case 'office': {
      for (let v = 6; v < H - 6; v += 11) {
        windowRow(ctx, c, 'left', n, v, v + 7, st.window, v === 6 && door.wall === 'left' ? door.index : -1);
        windowRow(ctx, c, 'right', n, v, v + 7, st.window, v === 6 && door.wall === 'right' ? door.index : -1);
      }
      break;
    }
    case 'library': {
      windowRow(ctx, c, 'left', n, 8, 18, st.window, door.wall === 'left' ? door.index : -1);
      windowRow(ctx, c, 'right', n, 8, 18, st.window, door.wall === 'right' ? door.index : -1);
      break;
    }
    case 'court': {
      for (const wall of ['left', 'right'] as const) {
        for (let i = 0; i < n * 2; i++) {
          const u = (i + 0.5) / (n * 2);
          fillPolygon(ctx, wallQuad(c, wall, u - 0.05, u + 0.05, 2, H - 6), '#ffffff');
          fillPolygon(ctx, wallQuad(c, wall, u + 0.05, u + 0.08, 2, H - 6), '#cfc5ad');
        }
        fillPolygon(ctx, wallQuad(c, wall, 0, 1, 0, 3), '#cfc5ad');
        fillPolygon(ctx, wallQuad(c, wall, 0, 1, H - 6, H), '#e9e1cc');
      }
      break;
    }
    case 'home': {
      windowRow(ctx, c, 'left', n, 5, 12, st.window, door.wall === 'left' ? door.index : -1);
      windowRow(ctx, c, 'right', n, 5, 12, st.window, door.wall === 'right' ? door.index : -1);
      break;
    }
  }

  // door
  const du = (door.index + 0.5) / n;
  fillPolygon(ctx, wallQuad(c, door.wall, du - 0.14, du + 0.14, 0, 13), INK);
  fillPolygon(ctx, wallQuad(c, door.wall, du - 0.1, du + 0.1, 0, 12), b.kind === 'showroom' ? '#ffffff' : '#7a4a2b');

  // wall outlines
  line(ctx, c.left, c.bottom, edge);
  line(ctx, c.bottom, c.right, edge);
  line(ctx, c.left, up(c.left, H), edge);
  line(ctx, c.bottom, up(c.bottom, H), edge);
  line(ctx, c.right, up(c.right, H), edge);

  // roof
  const rt = up(c.top, H);
  const rr = up(c.right, H);
  const rb = up(c.bottom, H);
  const rl = up(c.left, H);
  if (pitch > 0) {
    const apex = up(lerp(rt, rb, 0.5), pitch);
    fillPolygon(ctx, [rl, rt, apex], st.roof);
    fillPolygon(ctx, [rt, rr, apex], st.roofDark ?? st.roof);
    fillPolygon(ctx, [rl, rb, apex], st.roof);
    fillPolygon(ctx, [rb, rr, apex], st.roofDark ?? st.roof);
    line(ctx, rl, rb, edge);
    line(ctx, rb, rr, edge);
    line(ctx, rl, apex, edge);
    line(ctx, rr, apex, edge);
    line(ctx, rb, apex, edge);
    line(ctx, rl, rt, edge);
    line(ctx, rt, rr, edge);
    if (b.kind === 'home') {
      // chimney
      const ch = up(lerp(rt, rr, 0.5), 4);
      fillPolygon(ctx, [ch, { x: ch.x + 5, y: ch.y }, { x: ch.x + 5, y: ch.y - 9 }, { x: ch.x, y: ch.y - 9 }], '#9c4f33');
      line(ctx, { x: ch.x, y: ch.y - 9 }, { x: ch.x + 5, y: ch.y - 9 }, edge);
      // mailbox beside the door
      const mb = lerp(c.left, c.bottom, 0.12);
      fillPolygon(ctx, [{ x: mb.x - 2, y: mb.y + 6 }, { x: mb.x + 3, y: mb.y + 6 }, { x: mb.x + 3, y: mb.y + 1 }, { x: mb.x - 2, y: mb.y + 1 }], '#3d5aa8');
    } else {
      // "?" board on the library front
      const q = lerp(rl, rb, 0.5);
      fillPolygon(ctx, [{ x: q.x - 6, y: q.y - 4 }, { x: q.x + 6, y: q.y - 4 }, { x: q.x + 6, y: q.y + 8 }, { x: q.x - 6, y: q.y + 8 }], INK);
      fillPolygon(ctx, [{ x: q.x - 5, y: q.y - 3 }, { x: q.x + 5, y: q.y - 3 }, { x: q.x + 5, y: q.y + 7 }, { x: q.x - 5, y: q.y + 7 }], PALETTE.y!);
      const QMARK = ['.kkk.', 'k...k', '...k.', '..k..', '.....', '..k..'];
      QMARK.forEach((row, yy) => [...row].forEach((ch, xx) => {
        if (ch === 'k') {
          ctx.fillStyle = INK;
          ctx.fillRect(Math.round(q.x - 2 + xx), Math.round(q.y - 2 + yy), 1, 1);
        }
      }));
    }
  } else {
    fillPolygon(ctx, [rt, rr, rb, rl], st.roof);
    line(ctx, rl, rt, edge);
    line(ctx, rt, rr, edge);
    line(ctx, rr, rb, edge);
    line(ctx, rb, rl, edge);
    if (b.kind === 'court') {
      const apex = up(lerp(rl, rb, 0.5), 10);
      fillPolygon(ctx, [rl, rb, apex], '#efe7d3');
      line(ctx, rl, apex, edge);
      line(ctx, apex, rb, edge);
    }
    if (b.kind === 'tower') {
      const mid = lerp(rt, rb, 0.5);
      line(ctx, mid, up(mid, 16), INK);
      const on = Math.floor(timeMs / 600) % 2 === 0;
      ctx.fillStyle = on ? '#ff4d4d' : '#7a2a2a';
      ctx.fillRect(Math.round(mid.x) - 1, Math.round(mid.y) - 18, 3, 3);
    }
    if (b.kind === 'control') {
      // satellite dish
      const d = lerp(rt, rb, 0.45);
      fillPolygon(ctx, [{ x: d.x - 5, y: d.y - 2 }, { x: d.x + 5, y: d.y - 6 }, { x: d.x + 3, y: d.y + 1 }], '#e8ecf5');
      line(ctx, d, up(d, -4), INK);
    }
    if (b.kind === 'office') {
      const p = lerp(c.bottom, c.right, 0.85);
      drawSprite(ctx, PAPERS, p.x + 6, p.y + 8);
    }
  }
}

/** True if a world-space point lies on the extruded footprint of the building. */
export function buildingHit(b: Building, sx: number, sy: number): boolean {
  const h = BUILDING_HEIGHT[b.kind];
  for (let dz = 0; dz <= h; dz += 2) {
    const t = pickTile(sx, sy + dz);
    if (t.x >= b.x && t.x < b.x + b.size && t.y >= b.y && t.y < b.y + b.size) return true;
  }
  return false;
}
