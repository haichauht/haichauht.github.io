import { describe, expect, it } from 'vitest';
import { PALETTE, flipRows, parseSprite } from '../src/engine/pixels';
import * as sprites from '../src/world/sprites';

describe('parseSprite', () => {
  it('rejects ragged rows', () => {
    expect(() => parseSprite(['..', '...'])).toThrow(/width/);
  });

  it('rejects unknown colour keys', () => {
    expect(() => parseSprite(['.?'])).toThrow(/unknown/i);
  });

  it('maps dots to transparent and keys to colours', () => {
    const key = Object.keys(PALETTE)[0]!;
    const s = parseSprite([`.${key}`]);
    expect(s).toMatchObject({ w: 2, h: 1 });
    expect(s.px).toEqual([null, PALETTE[key]]);
  });

  it('keeps the palette within 32 colours', () => {
    expect(Object.keys(PALETTE).length).toBeLessThanOrEqual(32);
  });

  it('parses every sprite in the sprite sheet', () => {
    const all: string[][] = [
      ...sprites.CHAR_FRONT,
      ...sprites.CHAR_BACK,
      sprites.TREE,
      sprites.LAMP,
      sprites.FLOWERS,
      sprites.BENCH,
      sprites.CAR,
      sprites.PAPERS,
    ];
    expect(sprites.CHAR_FRONT).toHaveLength(4);
    expect(sprites.CHAR_BACK).toHaveLength(4);
    for (const rows of all) expect(() => parseSprite(rows)).not.toThrow();
    for (const f of [...sprites.CHAR_FRONT, ...sprites.CHAR_BACK]) expect(parseSprite(f)).toMatchObject({ w: 12, h: 22 });
  });

  it('mirrors rows horizontally', () => {
    expect(flipRows(['ab.', '.cd'])).toEqual(['.ba', 'dc.']);
  });
});
