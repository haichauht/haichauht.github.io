/** Single-character colour keys used by every sprite. '.' is transparent. */
export const PALETTE: Record<string, string> = {
  k: '#1d1b2e', // ink outline
  w: '#fff8e7', // warm white
  s: '#f2c39b', // skin
  S: '#d99a73', // skin shadow
  h: '#2b1d2a', // hair
  H: '#5a3d52', // hair highlight
  r: '#e0525b', // red
  R: '#a8343f', // red shadow
  b: '#3d5aa8', // blue
  B: '#28396e', // blue shadow
  g: '#5fb04a', // green
  G: '#3e8a3a', // green shadow
  L: '#8fd16a', // green light
  t: '#8a5a33', // wood
  T: '#5e3a22', // wood shadow
  y: '#f6c945', // yellow
  Y: '#d99a22', // yellow shadow
  p: '#e88bb8', // pink
  c: '#9fe0ef', // glass
  C: '#4ea3c6', // glass shadow
  n: '#a3a9bd', // grey
  N: '#5e6378', // grey shadow
  o: '#f08a3c', // orange
  e: '#eadfc4', // sand
  E: '#c9b48e', // sand shadow
  u: '#5aa9e0', // water
  U: '#3a7cc0', // water shadow
  v: '#b58bd9', // violet
  V: '#7b56a8', // violet shadow
};

export type ParsedSprite = { w: number; h: number; px: (string | null)[] };

export function parseSprite(rows: string[], palette: Record<string, string> = PALETTE): ParsedSprite {
  const w = rows[0]?.length ?? 0;
  const px: (string | null)[] = [];
  rows.forEach((row, i) => {
    if (row.length !== w) throw new Error(`sprite row ${i} has width ${row.length}, expected ${w}`);
    for (const ch of row) {
      if (ch === '.') px.push(null);
      else if (palette[ch]) px.push(palette[ch]!);
      else throw new Error(`unknown colour key "${ch}" in row ${i}`);
    }
  });
  return { w, h: rows.length, px };
}

export function flipRows(rows: string[]): string[] {
  return rows.map((r) => [...r].reverse().join(''));
}

const cache = new WeakMap<string[], HTMLCanvasElement>();

/** Rasterise pixel rows into a canvas, cached by the rows array. */
export function makeSprite(rows: string[]): HTMLCanvasElement {
  const hit = cache.get(rows);
  if (hit) return hit;
  const { w, h, px } = parseSprite(rows);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  px.forEach((c, i) => {
    if (!c) return;
    ctx.fillStyle = c;
    ctx.fillRect(i % w, Math.floor(i / w), 1, 1);
  });
  cache.set(rows, canvas);
  return canvas;
}
