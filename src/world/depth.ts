type Depthable = { x: number; y: number; size?: number };

/** Square buildings sort by their front corner, single tiles by x + y. */
export function depthKey(o: Depthable): number {
  return o.x + o.y + (o.size ? o.size - 1 : 0);
}

/** Ascending draw order; on equal keys a building is drawn before a single-tile object. */
export function compareDepth(a: Depthable, b: Depthable): number {
  const d = depthKey(a) - depthKey(b);
  if (d !== 0) return d;
  const ab = a.size ? 1 : 0;
  const bb = b.size ? 1 : 0;
  return bb - ab;
}
