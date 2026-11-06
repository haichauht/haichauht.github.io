import { tileToScreen } from '../engine/iso';
import { PALETTE, flipRows, makeSprite } from '../engine/pixels';
import type { Pt } from '../engine/types';
import { BUILDINGS, DECOR, MAP_H, MAP_W, tileAt, type Building, type Decor } from '../world/map';
import { drawBuilding, fillPolygon } from '../world/buildings';
import { compareDepth } from '../world/depth';
import type { Character } from '../world/character';
import { BENCH, BOAT, BUOY, CAP, CHAR_BACK, CHAR_FRONT, FLOWERS, LAMP, LIGHTHOUSE, TREE } from '../world/sprites';
import { SEA_NOTES, type SeaNote } from '../world/sea';
import { computeScale } from './scale';
import { clampCamera } from './camera';

/** World-space rectangle that must be visible to show the whole town. */
export const WORLD_BOUNDS = { minX: -MAP_H * 16 - 16, minY: -50, w: (MAP_W + MAP_H) * 16 + 32, h: (MAP_W + MAP_H) * 8 + 16 + 50 + 12 };

export type Scene = { character: Character; hover: string | null; timeMs: number };

const SEA = '#3a7cc0';
const FRONT_FLIP = CHAR_FRONT.map(flipRows);
const BACK_FLIP = CHAR_BACK.map(flipRows);
const DECOR_SPRITE: Record<Decor['kind'], string[]> = { tree: TREE, lamp: LAMP, flowers: FLOWERS, bench: BENCH };

const hash = (x: number, y: number) => {
  let h = (x * 374761393 + y * 668265263) | 0;
  h = (h ^ (h >>> 13)) * 1274126177;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

type Drawable =
  | { kind: 'building'; b: Building; x: number; y: number; size: number }
  | { kind: 'decor'; d: Decor; x: number; y: number }
  | { kind: 'character'; x: number; y: number };

export class Renderer {
  scale = 2;
  camera: Pt = { x: 0, y: 0 };
  private ctx: CanvasRenderingContext2D;
  private buffer = document.createElement('canvas');
  private bctx: CanvasRenderingContext2D;
  private ground: HTMLCanvasElement;
  private dpr = 1;
  private manualPan = false;
  private insetCss = 0;

  constructor(private canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext('2d');
    const bctx = this.buffer.getContext('2d');
    if (!ctx || !bctx) throw new Error('Canvas 2D is not available');
    this.ctx = ctx;
    this.bctx = bctx;
    this.ground = this.renderGround();
    this.camera = this.worldCentre();
  }

  resize(cssW: number, cssH: number, dpr: number): void {
    this.dpr = dpr;
    this.canvas.style.width = `${cssW}px`;
    this.canvas.style.height = `${cssH}px`;
    this.canvas.width = Math.round(cssW * dpr);
    this.canvas.height = Math.round(cssH * dpr);
    this.scale = computeScale(cssW, cssH, dpr, WORLD_BOUNDS);
    this.buffer.width = Math.ceil(this.canvas.width / this.scale);
    this.buffer.height = Math.ceil(this.canvas.height / this.scale);
    this.camera = this.clamp(this.camera);
  }

  fitsWorld(): boolean {
    return this.buffer.width >= WORLD_BOUNDS.w && this.buffer.height >= WORLD_BOUNDS.h;
  }

  private view(): Pt {
    return {
      x: Math.round(this.camera.x - this.buffer.width / 2),
      y: Math.round(this.camera.y - this.buffer.height / 2),
    };
  }

  worldToCss(sx: number, sy: number): Pt {
    const v = this.view();
    const k = this.scale / this.dpr;
    return { x: (sx - v.x) * k, y: (sy - v.y) * k };
  }

  cssToWorld(cx: number, cy: number): Pt {
    const v = this.view();
    const k = this.dpr / this.scale;
    return { x: cx * k + v.x, y: cy * k + v.y };
  }

  panBy(dxCss: number, dyCss: number): void {
    const k = this.dpr / this.scale;
    this.manualPan = true;
    this.camera = this.clamp({ x: this.camera.x - dxCss * k, y: this.camera.y - dyCss * k });
  }

  resumeFollow(): void {
    this.manualPan = false;
  }

  /** CSS px on the right covered by a side panel; the map re-centres in the remaining area. */
  setInsetRight(css: number): void {
    this.insetCss = css;
    this.camera = this.clamp(this.camera);
  }

  private insetWorld(): number {
    return (this.insetCss * this.dpr) / this.scale;
  }

  /** Ease the camera toward a world point. Returns true while still moving. */
  follow(target: Pt, dtMs: number, instant: boolean): boolean {
    if (this.manualPan) return false;
    const goal = this.clamp({ x: target.x + this.insetWorld() / 2, y: target.y });
    if (instant) {
      this.camera = goal;
      return false;
    }
    const k = 1 - Math.exp(-dtMs / 140);
    const nx = this.camera.x + (goal.x - this.camera.x) * k;
    const ny = this.camera.y + (goal.y - this.camera.y) * k;
    const moving = Math.abs(goal.x - nx) + Math.abs(goal.y - ny) > 0.5;
    this.camera = moving ? { x: nx, y: ny } : goal;
    return moving;
  }

  private worldCentre(): Pt {
    return { x: WORLD_BOUNDS.minX + WORLD_BOUNDS.w / 2, y: WORLD_BOUNDS.minY + WORLD_BOUNDS.h / 2 };
  }

  private clamp(p: Pt): Pt {
    return clampCamera(p, { w: this.buffer.width, h: this.buffer.height }, this.insetWorld(), WORLD_BOUNDS);
  }

  /** Static ground layer covering WORLD_BOUNDS. */
  private renderGround(): HTMLCanvasElement {
    const g = document.createElement('canvas');
    g.width = WORLD_BOUNDS.w;
    g.height = WORLD_BOUNDS.h;
    const ctx = g.getContext('2d')!;
    ctx.fillStyle = SEA;
    ctx.fillRect(0, 0, g.width, g.height);
    const ox = -WORLD_BOUNDS.minX;
    const oy = -WORLD_BOUNDS.minY;
    for (let s = 0; s <= MAP_W + MAP_H - 2; s++) {
      for (let x = 0; x < MAP_W; x++) {
        const y = s - x;
        if (y < 0 || y >= MAP_H) continue;
        const t = tileToScreen(x, y);
        const top = { x: t.sx + ox, y: t.sy + oy };
        const right = { x: top.x + 16, y: top.y + 8 };
        const bottom = { x: top.x, y: top.y + 16 };
        const left = { x: top.x - 16, y: top.y + 8 };
        const kind = tileAt(x, y);
        const odd = (x + y) % 2 === 0;
        const color =
          kind === 'water' ? PALETTE.u! : kind === 'path' ? PALETTE.e! : kind === 'plaza' ? (odd ? '#efe4c8' : '#e2d4b2') : odd ? '#64b54e' : '#5aab46';
        fillPolygon(ctx, [top, right, bottom, left], color);
        if (kind === 'water') {
          if (hash(x, y) > 0.7) {
            ctx.fillStyle = '#9fd3f5';
            ctx.fillRect(Math.round(top.x - 4 + hash(y, x) * 8), Math.round(top.y + 6), 4, 1);
          }
          continue;
        }
        if (kind === 'grass' && hash(x, y) > 0.55) {
          ctx.fillStyle = '#3e8a3a';
          const gx = Math.round(top.x - 6 + hash(y, x) * 12);
          const gy = Math.round(top.y + 5 + hash(x + 7, y) * 6);
          ctx.fillRect(gx, gy, 1, 2);
          ctx.fillRect(gx + 2, gy - 1, 1, 3);
        }
        if (kind === 'path') {
          ctx.fillStyle = PALETTE.E!;
          ctx.fillRect(Math.round(top.x - 3 + hash(x, y) * 6), Math.round(top.y + 7), 2, 1);
        }
        // little cliffs where land meets water on the visible sides
        if (tileAt(x + 1, y) === 'water') fillPolygon(ctx, [right, bottom, { x: bottom.x, y: bottom.y + 4 }, { x: right.x, y: right.y + 4 }], '#8a6a45');
        if (tileAt(x, y + 1) === 'water') fillPolygon(ctx, [left, bottom, { x: bottom.x, y: bottom.y + 4 }, { x: left.x, y: left.y + 4 }], '#a8845a');
      }
    }
    return g;
  }

  draw(scene: Scene): void {
    const ctx = this.bctx;
    const v = this.view();
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = SEA;
    ctx.fillRect(0, 0, this.buffer.width, this.buffer.height);
    ctx.drawImage(this.ground, WORLD_BOUNDS.minX - v.x, WORLD_BOUNDS.minY - v.y);

    const ox = -v.x;
    const oy = -v.y;
    for (const n of SEA_NOTES) this.drawSeaNote(ctx, n, ox, oy, scene.timeMs);
    const items: Drawable[] = [];
    for (const b of BUILDINGS) items.push({ kind: 'building', b, x: b.x, y: b.y, size: b.size });
    for (const d of DECOR) items.push({ kind: 'decor', d, x: d.x, y: d.y });
    const front = scene.character.depthTiles().reduce((a, p) => (p.x + p.y > a.x + a.y ? p : a));
    items.push({ kind: 'character', x: front.x, y: front.y });
    items.sort(compareDepth);

    for (const it of items) {
      if (it.kind === 'building') {
        drawBuilding(ctx, it.b, ox, oy, scene.hover === it.b.id, scene.timeMs);
      } else if (it.kind === 'decor') {
        const t = tileToScreen(it.x, it.y);
        const s = makeSprite(DECOR_SPRITE[it.d.kind]);
        const cx = t.sx + ox;
        const base = t.sy + oy + 8 + (it.d.kind === 'flowers' ? 3 : 4);
        if (it.d.kind === 'tree') fillPolygon(ctx, [{ x: cx - 7, y: base - 2 }, { x: cx, y: base - 5 }, { x: cx + 7, y: base - 2 }, { x: cx, y: base + 1 }], 'rgba(29,27,46,0.22)');
        ctx.drawImage(s, Math.round(cx - s.width / 2), Math.round(base - s.height));
      } else {
        this.drawCharacter(ctx, scene.character, ox, oy);
      }
    }

    this.ctx.imageSmoothingEnabled = false;
    this.ctx.drawImage(this.buffer, 0, 0, this.buffer.width * this.scale, this.buffer.height * this.scale);
  }

  private drawSeaNote(ctx: CanvasRenderingContext2D, n: SeaNote, ox: number, oy: number, timeMs: number): void {
    const x = Math.round(n.x + ox);
    const y = Math.round(n.y + oy);
    const tick = Math.floor(timeMs / 600) % 2;
    // Sea decorations are drawn at 2× so they read as clearly as the town at a glance.
    const islet = () => {
      fillPolygon(ctx, [{ x: x - 36, y: y + 2 }, { x, y: y - 16 }, { x: x + 36, y: y + 2 }, { x, y: y + 20 }], '#e3d3a8');
      fillPolygon(ctx, [{ x: x - 26, y }, { x, y: y - 13 }, { x: x + 26, y }, { x, y: y + 13 }], '#64b54e');
      fillPolygon(ctx, [{ x: x - 36, y: y + 2 }, { x, y: y + 20 }, { x, y: y + 25 }, { x: x - 36, y: y + 7 }], '#a8845a');
      fillPolygon(ctx, [{ x, y: y + 20 }, { x: x + 36, y: y + 2 }, { x: x + 36, y: y + 7 }, { x, y: y + 25 }], '#8a6a45');
    };
    const sprite = (rows: string[], cx: number, bottom: number) => {
      const s = makeSprite(rows);
      ctx.drawImage(s, Math.round(cx - s.width), Math.round(bottom - s.height * 2), s.width * 2, s.height * 2);
    };
    const ripple = (cx: number, cy: number, w: number) => {
      ctx.fillStyle = '#9fd3f5';
      ctx.fillRect(cx - w, cy, w - 2, 1);
      ctx.fillRect(cx + 3, cy + 1, w - 3, 1);
    };
    if (n.kind === 'lighthouse') {
      islet();
      sprite(LIGHTHOUSE, x, y + 4);
      if (tick === 0) fillPolygon(ctx, [{ x: x + 6, y: y - 20 }, { x: x + 46, y: y - 30 }, { x: x + 46, y: y - 10 }], 'rgba(255, 236, 130, 0.75)');
    } else if (n.kind === 'cap') {
      islet();
      sprite(CAP, x, y + 2);
    } else if (n.kind === 'boat') {
      sprite(BOAT, x, y - tick * 2);
      ripple(x, y + 2, 20);
      ripple(x + 6, y + 6, 12);
    } else {
      [-26, 0, 26].forEach((dx, i) => {
        const bob = (tick + i) % 2;
        sprite(BUOY, x + dx, y - bob * 2);
        ripple(x + dx, y + 2, 8);
      });
    }
  }

  private drawCharacter(ctx: CanvasRenderingContext2D, c: Character, ox: number, oy: number): void {
    const t = tileToScreen(c.pos.x, c.pos.y);
    const cx = Math.round(t.sx + ox);
    const foot = Math.round(t.sy + oy + 8 + 3);
    fillPolygon(ctx, [{ x: cx - 6, y: foot - 1 }, { x: cx, y: foot - 3 }, { x: cx + 6, y: foot - 1 }, { x: cx, y: foot + 1 }], 'rgba(29,27,46,0.3)');
    const f = c.frame();
    const rows =
      c.facing === 'se' ? CHAR_FRONT[f]! : c.facing === 'sw' ? FRONT_FLIP[f]! : c.facing === 'nw' ? CHAR_BACK[f]! : BACK_FLIP[f]!;
    const s = makeSprite(rows);
    const bob = c.isMoving() && f % 2 === 1 ? 1 : 0;
    ctx.drawImage(s, cx - 6, foot - s.height + 1 - bob);
  }
}

/** World point just above a building's roof, used to place its label. */
export function buildingLabelAnchor(b: Building, height: number): Pt {
  const t = tileToScreen(b.x + b.size / 2, b.y + b.size / 2);
  return { x: t.sx, y: t.sy - height - 6 };
}

/** World point just above the character's head (for the speech bubble). */
export function characterHeadAnchor(c: Character): Pt {
  const t = tileToScreen(c.pos.x, c.pos.y);
  return { x: t.sx, y: t.sy + 8 - 26 };
}
