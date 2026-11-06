export type Rect = { x: number; y: number; w: number; h: number };

function overlapArea(a: Rect, b: Rect): number {
  const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  return w > 0 && h > 0 ? w * h : 0;
}

/** Put the speech bubble above the head unless that covers labels and below covers less. */
export function chooseBubblePlacement(above: Rect, below: Rect, obstacles: Rect[]): 'above' | 'below' {
  const cost = (r: Rect) => obstacles.reduce((sum, o) => sum + overlapArea(r, o), 0);
  const a = cost(above);
  if (a === 0) return 'above';
  return cost(below) < a ? 'below' : 'above';
}
