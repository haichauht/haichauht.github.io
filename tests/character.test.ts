import { describe, expect, it } from 'vitest';
import { Character } from '../src/world/character';

describe('Character', () => {
  it('walks a 3-tile path in 750 ms and reports arrival once', () => {
    const c = new Character({ x: 0, y: 0 });
    c.setPath([{ x: 1, y: 0 }, { x: 2, y: 0 }, { x: 3, y: 0 }]);
    expect(c.update(749)).toBe('moving');
    expect(c.isMoving()).toBe(true);
    expect(c.update(1)).toBe('arrived');
    expect(c.update(16)).toBe('idle');
    expect(c.tile).toEqual({ x: 3, y: 0 });
    expect(c.pos).toEqual({ x: 3, y: 0 });
  });

  it('retargets mid-step without jumping', () => {
    const c = new Character({ x: 0, y: 0 });
    c.setPath([{ x: 1, y: 0 }, { x: 2, y: 0 }]);
    c.update(125);
    expect(c.pos.x).toBeCloseTo(0.5);
    expect(c.anchor()).toEqual({ x: 1, y: 0 });
    c.setPath([{ x: 1, y: 1 }, { x: 1, y: 2 }]);
    let prev = { ...c.pos };
    let result = 'moving';
    for (let i = 0; i < 100 && result !== 'arrived'; i++) {
      result = c.update(16);
      const jump = Math.abs(c.pos.x - prev.x) + Math.abs(c.pos.y - prev.y);
      expect(jump).toBeLessThanOrEqual(0.5);
      prev = { ...c.pos };
    }
    expect(result).toBe('arrived');
    expect(c.tile).toEqual({ x: 1, y: 2 });
  });

  it('faces the direction of travel', () => {
    const c = new Character({ x: 5, y: 5 });
    const face = (dx: number, dy: number) => {
      c.teleport({ x: 5, y: 5 });
      c.setPath([{ x: 5 + dx, y: 5 + dy }]);
      c.update(10);
      return c.facing;
    };
    expect(face(1, 0)).toBe('se');
    expect(face(0, 1)).toBe('sw');
    expect(face(-1, 0)).toBe('nw');
    expect(face(0, -1)).toBe('ne');
  });

  it('teleports and clears the path', () => {
    const c = new Character({ x: 0, y: 0 });
    c.setPath([{ x: 1, y: 0 }]);
    c.teleport({ x: 7, y: 8 });
    expect(c.tile).toEqual({ x: 7, y: 8 });
    expect(c.pos).toEqual({ x: 7, y: 8 });
    expect(c.isMoving()).toBe(false);
    expect(c.update(16)).toBe('idle');
  });

  it('animates frames only while moving', () => {
    const c = new Character({ x: 0, y: 0 });
    expect(c.frame()).toBe(0);
    c.setPath([{ x: 1, y: 0 }, { x: 2, y: 0 }]);
    c.update(130);
    expect(c.frame()).toBe(1);
    c.update(130);
    expect(c.frame()).toBe(2);
  });
});
