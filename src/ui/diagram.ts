import type { Project } from '../content/types';
import { el } from './dom';

/** Top-to-bottom block diagram: rows of nodes joined by arrows, followed by design notes. */
export function renderDiagram(a: Project['architecture']): HTMLElement {
  const root = el('div', { class: 'diagram' });
  a.rows.forEach((row, i) => {
    if (i > 0) root.append(el('div', { class: 'arrow', 'aria-hidden': 'true' }, ['▼']));
    root.append(
      el(
        'div',
        { class: 'row' },
        row.nodes.map((n) => el('div', { class: 'node' }, [el('strong', {}, [n.label]), n.detail ? el('span', {}, [n.detail]) : null])),
      ),
    );
  });
  const wrap = el('div', {}, [root]);
  if (a.notes.length) {
    wrap.append(el('h3', { class: 'sub' }, ['Design notes']), el('ul', { class: 'notes' }, a.notes.map((n) => el('li', {}, [n]))));
  }
  return wrap;
}
