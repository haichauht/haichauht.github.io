import { describe, expect, it } from 'vitest';
import { PROJECTS } from '../src/content/projects';
import { clampCamera } from '../src/render/camera';

describe('recruiter feedback: content', () => {
  it('tags every project with a category and a short tagline', () => {
    const cats = Object.fromEntries(PROJECTS.map((p) => [p.id, p.category]));
    expect(cats).toEqual({ vivi: 'Program', gsoft: 'Work', labs: 'Program', vric: 'Research', viquad: 'Academic', ir: 'Academic' });
    for (const p of PROJECTS) {
      expect(p.tagline.length, p.id).toBeGreaterThan(0);
      expect(p.tagline.length, p.id).toBeLessThanOrEqual(34);
    }
  });

  it('states my role for the projects where it is known', () => {
    for (const id of ['vivi', 'gsoft', 'labs', 'vric'] as const) {
      const p = PROJECTS.find((x) => x.id === id)!;
      expect(p.myRole?.length ?? 0, id).toBeGreaterThanOrEqual(2);
      expect(p.myRole?.length ?? 0, id).toBeLessThanOrEqual(3);
    }
  });
});

describe('clampCamera', () => {
  const bounds = { minX: -368, minY: -40, w: 736, h: 420 };

  it('centres the world when it fits', () => {
    expect(clampCamera({ x: 100, y: 50 }, { w: 800, h: 450 }, 0, bounds)).toEqual({ x: 0, y: 170 });
  });

  it('shifts the centre right by half the inset so the map sits left of a side panel', () => {
    // 1440×900 at scale 2 → 720×450 buffer; a 476 css px panel = 238 world px
    // visible map area is 720 − 238 = 482 px wide, so the camera may pan from the map's left edge…
    expect(clampCamera({ x: -10000, y: 0 }, { w: 720, h: 450 }, 238, bounds).x).toBe(-368 + 360);
    // …to where the map's right edge meets the panel
    expect(clampCamera({ x: 10000, y: 0 }, { w: 720, h: 450 }, 238, bounds).x).toBe(-368 + 736 - 482 + 360);
    // when the remaining area still fits the whole map, it is centred in that area
    expect(clampCamera({ x: 0, y: 0 }, { w: 1000, h: 450 }, 238, bounds).x).toBe(119);
  });

  it('keeps the camera within bounds when the world is larger than the view', () => {
    const c = clampCamera({ x: 10000, y: -10000 }, { w: 300, h: 200 }, 0, bounds);
    expect(c).toEqual({ x: -368 + 736 - 150, y: -40 + 100 });
  });
});
