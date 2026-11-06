/**
 * Integer device-pixel size of one art pixel.
 * 2 CSS px on screens >= 700 CSS px wide, 1 CSS px below, larger when the whole world still fits.
 */
export function computeScale(cssW: number, cssH: number, dpr: number, world: { w: number; h: number }): number {
  const base = cssW < 700 ? 1 : 2;
  const fit = Math.floor(Math.min(cssW / world.w, cssH / world.h));
  const css = Math.max(base, fit);
  return Math.max(1, Math.round(css * dpr));
}
