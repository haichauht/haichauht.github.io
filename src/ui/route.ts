import { TABS, type ProjectId, type TabId } from '../content/types';

export type Route = { kind: 'project'; id: ProjectId; tab: TabId } | { kind: 'home' };

const IDS: readonly ProjectId[] = ['vivi', 'labs', 'vric', 'gsoft', 'viquad', 'ir'];

export function parseHash(hash: string): Route | null {
  const parts = hash.replace(/^#/, '').split('/');
  if (parts.length === 1 && parts[0] === 'home') return { kind: 'home' };
  if (parts[0] !== 'project' || parts.length < 2 || parts.length > 3) return null;
  const id = parts[1] as ProjectId;
  if (!IDS.includes(id)) return null;
  const tab = (parts[2] ?? 'overview') as TabId;
  if (!TABS.includes(tab)) return null;
  return { kind: 'project', id, tab };
}

export function toHash(r: Route): string {
  if (r.kind === 'home') return '#home';
  return r.tab === 'overview' ? `#project/${r.id}` : `#project/${r.id}/${r.tab}`;
}
