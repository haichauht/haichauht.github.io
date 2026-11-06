import { describe, expect, it } from 'vitest';
import { characterStatus, TIPS } from '../src/ui/status';
import { SEA_NOTES } from '../src/world/sea';

const idle = { moving: false, destination: null, reading: null, tip: 0, touch: false, greeted: true };

describe('character speech bubble', () => {
  it('greets first-time visitors', () => {
    expect(characterStatus({ ...idle, greeted: false })).toMatch(/^Hi, I'm Chau!/);
  });

  it('says where it is walking', () => {
    expect(characterStatus({ ...idle, moving: true, destination: 'ViVi' })).toBe('Walking to ViVi…');
    expect(characterStatus({ ...idle, moving: true })).toBe('Exploring the town…');
  });

  it('says what is open', () => {
    expect(characterStatus({ ...idle, reading: 'GSoft' })).toBe('Reading about GSoft');
  });

  it('rotates usage tips while idle, with touch wording on phones', () => {
    expect(characterStatus({ ...idle, tip: 0 })).toBe(TIPS.mouse[0]);
    expect(characterStatus({ ...idle, tip: TIPS.mouse.length + 1 })).toBe(TIPS.mouse[1]);
    expect(characterStatus({ ...idle, touch: true, tip: 0 })).toBe(TIPS.touch[0]);
    expect(TIPS.mouse.join(' ')).toMatch(/WASD/);
    expect(TIPS.touch.join(' ')).not.toMatch(/WASD|Click/);
  });
});

describe('open to work note', () => {
  it('lists the three cities', () => {
    const open = SEA_NOTES.find((n) => n.id === 'open')!;
    expect(open.text).toContain('Hanoi');
    expect(open.text).toContain('Da Nang');
    expect(open.text).toContain('Ho Chi Minh City');
  });
});
