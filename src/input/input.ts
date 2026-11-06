import type { Pt } from '../engine/types';
import { pickTarget, type Target } from '../world/picking';

export type InputHandlers = {
  toWorld(cx: number, cy: number): Pt;
  from(): Pt;
  onTarget(t: Target): void;
  onHover(id: string | null): void;
  onPan(dx: number, dy: number): void;
  onStep(dx: number, dy: number): void;
  onEscape(): void;
};

const DRAG_THRESHOLD = 6;

const STEP_KEYS: Record<string, [number, number]> = {
  ArrowUp: [0, -1], w: [0, -1], W: [0, -1],
  ArrowDown: [0, 1], s: [0, 1], S: [0, 1],
  ArrowLeft: [-1, 0], a: [-1, 0], A: [-1, 0],
  ArrowRight: [1, 0], d: [1, 0], D: [1, 0],
};

/** Pointer + keyboard → game commands. Returns a detach function. */
export function attachInput(canvas: HTMLCanvasElement, h: InputHandlers): () => void {
  let down: { id: number; x: number; y: number; lastX: number; lastY: number; dragging: boolean } | null = null;

  const local = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const onDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    const p = local(e);
    down = { id: e.pointerId, x: p.x, y: p.y, lastX: p.x, lastY: p.y, dragging: false };
    canvas.setPointerCapture(e.pointerId);
  };

  const onMove = (e: PointerEvent) => {
    const p = local(e);
    if (down && down.id === e.pointerId) {
      if (!down.dragging && Math.hypot(p.x - down.x, p.y - down.y) > DRAG_THRESHOLD) down.dragging = true;
      if (down.dragging) {
        h.onPan(p.x - down.lastX, p.y - down.lastY);
        canvas.style.cursor = 'grabbing';
      }
      down.lastX = p.x;
      down.lastY = p.y;
      return;
    }
    if (e.pointerType === 'mouse') {
      const w = h.toWorld(p.x, p.y);
      const t = pickTarget(w.x, w.y, h.from());
      h.onHover(t?.kind === 'building' ? t.building.id : null);
      canvas.style.cursor = t?.kind === 'building' ? 'pointer' : 'default';
    }
  };

  const onUp = (e: PointerEvent) => {
    if (!down || down.id !== e.pointerId) return;
    const wasDrag = down.dragging;
    down = null;
    canvas.style.cursor = 'default';
    if (wasDrag) return;
    const p = local(e);
    const w = h.toWorld(p.x, p.y);
    const t = pickTarget(w.x, w.y, h.from());
    if (t) h.onTarget(t);
  };

  const onCancel = () => {
    down = null;
  };

  const onLeave = () => h.onHover(null);

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      h.onEscape();
      return;
    }
    const el = document.activeElement;
    const inUi = el instanceof HTMLElement && el !== document.body && el !== canvas && !!el.closest('input, textarea, select, [role="dialog"], .list');
    if (inUi || e.altKey || e.ctrlKey || e.metaKey) return;
    const step = STEP_KEYS[e.key];
    if (step) {
      e.preventDefault();
      h.onStep(step[0], step[1]);
    }
  };

  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onCancel);
  canvas.addEventListener('pointerleave', onLeave);
  window.addEventListener('keydown', onKey);
  return () => {
    canvas.removeEventListener('pointerdown', onDown);
    canvas.removeEventListener('pointermove', onMove);
    canvas.removeEventListener('pointerup', onUp);
    canvas.removeEventListener('pointercancel', onCancel);
    canvas.removeEventListener('pointerleave', onLeave);
    window.removeEventListener('keydown', onKey);
  };
}
