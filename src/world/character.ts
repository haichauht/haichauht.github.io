import type { Pt } from '../engine/types';

export type Facing = 'se' | 'sw' | 'ne' | 'nw';

export const STEP_MS = 250; // 4 tiles per second
const EPS = 1e-6;

export class Character {
  tile: Pt;
  pos: Pt;
  facing: Facing = 'se';
  private to: Pt | null = null;
  private t = 0;
  private queue: Pt[] = [];
  private travelled = 0;

  constructor(start: Pt) {
    this.tile = { ...start };
    this.pos = { ...start };
  }

  /** Tile being entered while mid-step, otherwise the current tile. Paths should start here. */
  anchor(): Pt {
    return { ...(this.to ?? this.tile) };
  }

  /** Replace the remaining route. The current step (if any) is finished first. */
  setPath(path: Pt[]): void {
    this.queue = path.map((p) => ({ ...p }));
    if (!this.to) this.startNextStep();
  }

  teleport(p: Pt): void {
    this.tile = { ...p };
    this.pos = { ...p };
    this.to = null;
    this.t = 0;
    this.queue = [];
    this.travelled = 0;
  }

  isMoving(): boolean {
    return this.to !== null;
  }

  frame(): number {
    return this.to ? Math.floor(this.travelled * 2) % 4 : 0;
  }

  depthTiles(): Pt[] {
    return this.to ? [this.tile, this.to] : [this.tile];
  }

  update(dtMs: number): 'idle' | 'moving' | 'arrived' {
    if (!this.to) return 'idle';
    let remaining = dtMs;
    while (this.to && remaining > 0) {
      const need = (1 - this.t) * STEP_MS;
      if (remaining >= need - EPS) {
        remaining -= need;
        this.travelled += 1 - this.t;
        this.tile = this.to;
        this.to = null;
        this.t = 0;
        this.startNextStep();
        if (!this.to) {
          this.pos = { ...this.tile };
          this.travelled = 0;
          return 'arrived';
        }
      } else {
        this.t += remaining / STEP_MS;
        this.travelled += remaining / STEP_MS;
        remaining = 0;
      }
    }
    if (this.to) {
      this.pos = {
        x: this.tile.x + (this.to.x - this.tile.x) * this.t,
        y: this.tile.y + (this.to.y - this.tile.y) * this.t,
      };
    }
    return 'moving';
  }

  private startNextStep(): void {
    const next = this.queue.shift();
    if (!next) return;
    const dx = next.x - this.tile.x;
    const dy = next.y - this.tile.y;
    if (dx > 0) this.facing = 'se';
    else if (dx < 0) this.facing = 'nw';
    else if (dy > 0) this.facing = 'sw';
    else if (dy < 0) this.facing = 'ne';
    this.to = next;
    this.t = 0;
  }
}
