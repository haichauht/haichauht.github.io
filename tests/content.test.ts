import { describe, expect, it } from 'vitest';
import { PROJECTS } from '../src/content/projects';
import { PROFILE } from '../src/content/profile';

function strings(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap(strings);
  if (value && typeof value === 'object') return Object.values(value).flatMap(strings);
  return [];
}

const FORBIDDEN = ['[điền', 'TODO', 'TBD', 'lorem'];

describe('projects', () => {
  it('lists the six projects in order with unique buildings', () => {
    expect(PROJECTS.map((p) => p.id)).toEqual(['vivi', 'gsoft', 'labs', 'vric', 'viquad', 'ir']);
    const kinds = PROJECTS.map((p) => p.building);
    expect(new Set(kinds).size).toBe(6);
    expect(kinds).not.toContain('home');
  });

  it('contains no placeholders anywhere', () => {
    for (const s of [...strings(PROJECTS), ...strings(PROFILE)]) {
      for (const bad of FORBIDDEN) expect(s, s).not.toContain(bad);
    }
  });

  it.each(PROJECTS.map((p) => [p.id, p] as const))('%s has complete panels', (_id, p) => {
    const sentences = p.summary.split(/(?<=[.!?])\s+/).filter(Boolean);
    expect(sentences.length).toBeGreaterThanOrEqual(2);
    expect(sentences.length).toBeLessThanOrEqual(4);
    expect(p.highlights.length).toBeGreaterThanOrEqual(2);
    expect(p.highlights.length).toBeLessThanOrEqual(4);
    expect(p.architecture.rows.length).toBeGreaterThanOrEqual(2);
    for (const row of p.architecture.rows) expect(row.nodes.length).toBeGreaterThan(0);
    expect(p.links.length > 0 || (p.codeNote ?? '').trim().length > 0).toBe(true);
    for (const l of p.links) expect(l.url).toMatch(/^https:\/\//);
  });

  it('keeps the CV numbers verbatim', () => {
    const text = (id: string) => strings(PROJECTS.find((p) => p.id === id)).join(' ');
    expect(text('vivi')).toContain('57/57');
    expect(text('vivi')).toContain('$0.0016');
    expect(text('vric')).toContain('0.700');
    expect(text('vric')).toContain('0.727');
    expect(text('viquad')).toContain('0.80');
  });
});

describe('profile', () => {
  it('stores plain contact values and https profile links', () => {
    expect(PROFILE.contacts.email).not.toMatch(/^mailto:/);
    expect(PROFILE.contacts.phone).not.toMatch(/^tel:/);
    expect(PROFILE.contacts.linkedin).toMatch(/^https:\/\//);
    expect(PROFILE.contacts.github).toMatch(/^https:\/\//);
    expect(PROFILE.cvUrl).toBe('Huynh-Thi-Hai-Chau-CV.pdf');
  });
});
