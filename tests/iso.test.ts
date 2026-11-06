import { describe, expect, it } from 'vitest';
import { pickTile, screenToTile, tileToScreen } from '../src/engine/iso';

describe('iso math', () => {
  it('maps tiles to their top vertex', () => {
    expect(tileToScreen(0, 0)).toEqual({ sx: 0, sy: 0 });
    expect(tileToScreen(3, 1)).toEqual({ sx: 32, sy: 32 });
  });

  it('round-trips every tile centre', () => {
    for (let x = 0; x < 22; x++) {
      for (let y = 0; y < 22; y++) {
        const { sx, sy } = tileToScreen(x, y);
        expect(pickTile(sx, sy + 8)).toEqual({ x, y });
      }
    }
  });

  it('picks the same tile just inside each vertex', () => {
    const { sx, sy } = tileToScreen(5, 7);
    expect(pickTile(sx - 15, sy + 8)).toEqual({ x: 5, y: 7 });
    expect(pickTile(sx + 15, sy + 8)).toEqual({ x: 5, y: 7 });
    expect(pickTile(sx, sy + 0.5)).toEqual({ x: 5, y: 7 });
    expect(pickTile(sx, sy + 15.5)).toEqual({ x: 5, y: 7 });
  });

  it('returns fractional tile coordinates', () => {
    expect(screenToTile(0, 8)).toEqual({ x: 0.5, y: 0.5 });
  });
});
