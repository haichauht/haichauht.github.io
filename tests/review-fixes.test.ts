import { describe, expect, it } from 'vitest';
import { findPath } from '../src/engine/pathfinding';
import { GRID, MAP_H, MAP_W, SPAWN, isBlocked } from '../src/world/map';
import { PROJECTS } from '../src/content/projects';
import { PROFILE } from '../src/content/profile';

describe('review fixes', () => {
  it('every walkable tile is reachable from spawn', () => {
    const stranded: string[] = [];
    for (let x = 0; x < MAP_W; x++)
      for (let y = 0; y < MAP_H; y++)
        if (!isBlocked(x, y) && findPath(GRID, SPAWN, { x, y }) === null) stranded.push(`${x},${y}`);
    expect(stranded).toEqual([]);
  });

  it('qualifies simulated data and coursework where cards show numbers', () => {
    const vric = PROJECTS.find((p) => p.id === 'vric')!;
    const labs = PROJECTS.find((p) => p.id === 'labs')!;
    expect(vric.subtitle.toLowerCase()).toContain('simulated');
    expect(labs.subtitle.toLowerCase()).toContain('coursework');
    expect(PROFILE.summary.join(' ').toLowerCase()).toContain('simulated');
  });

  it('keeps the CV wording for the ViVi cost figure', () => {
    const vivi = PROJECTS.find((p) => p.id === 'vivi')!;
    const cost = vivi.highlights.find((h) => h.value.includes('$0.0016'))!;
    expect(cost.value + ' ' + cost.label).toMatch(/about|~/i);
    expect(cost.label.toLowerCase()).toContain('team');
  });
});
