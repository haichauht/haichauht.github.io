import { describe, expect, it } from 'vitest';
import { parseHash, toHash } from '../src/ui/route';

describe('routes', () => {
  it('parses a project with the default tab', () => {
    expect(parseHash('#project/vivi')).toEqual({ kind: 'project', id: 'vivi', tab: 'overview' });
  });

  it('parses an explicit tab', () => {
    expect(parseHash('#project/vric/architecture')).toEqual({ kind: 'project', id: 'vric', tab: 'architecture' });
  });

  it('rejects unknown ids', () => {
    expect(parseHash('#project/nope')).toBeNull();
    expect(parseHash('#project/vivi/zzz')).toBeNull();
    expect(parseHash('#foo')).toBeNull();
    expect(parseHash('')).toBeNull();
  });

  it('parses home', () => {
    expect(parseHash('#home')).toEqual({ kind: 'home' });
  });

  it('round-trips through toHash', () => {
    for (const h of ['#project/labs/code', '#home']) expect(toHash(parseHash(h)!)).toBe(h);
    expect(toHash({ kind: 'project', id: 'ir', tab: 'overview' })).toBe('#project/ir');
  });
});
