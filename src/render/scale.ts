/**
 * Integer device-pixel size of one art pixel.
 * Phones (< 700 CSS px): 1 CSS px per art pixel. Desktop: 2 CSS px, but shrink (never below
 * ~1.25 CSS px) so the whole world fits; grow on big screens when it still fits.
 */
export function computeScale(cssW: number, cssH: number, dpr: number, world: { w: number; h: number }): number {
  const fit = Math.floor(Math.min((cssW * dpr) / world.w, (cssH * dpr) / world.h));
  if (cssW < 700) return Math.max(1, Math.round(dpr), fit);
  const want = Math.round(2 * dpr);
  if (fit >= want) return fit;
  return Math.max(1, fit, Math.ceil(1.25 * dpr));
}
