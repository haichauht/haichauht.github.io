import type { Pt } from '../engine/types';
import type { SeaNote } from '../world/sea';
import { el } from './dom';

/** Small HTML notes floating next to the sea decorations. Purely decorative for pointers. */
export class SeaNotes {
  private nodes: { note: SeaNote; node: HTMLElement }[] = [];

  constructor(root: HTMLElement, notes: SeaNote[]) {
    const layer = el('div', { class: 'sea-notes' });
    for (const note of notes) {
      const node = el('div', { class: `sea-note ${note.place}`, role: 'note', 'data-id': note.id }, [
        el('strong', {}, [note.title]),
        el('span', {}, [note.text]),
      ]);
      this.nodes.push({ note, node });
      layer.append(node);
    }
    root.append(layer);
  }

  position(toCss: (x: number, y: number) => Pt): void {
    for (const { note, node } of this.nodes) {
      // just under the islet / waterline, or just above the top of the decoration
      const p = toCss(note.x, note.place === 'above' ? note.y - note.h - 6 : note.y + 14);
      const dy = note.place === 'above' ? '-100%' : '0';
      node.style.transform = `translate(${Math.round(p.x)}px, ${Math.round(p.y)}px) translate(-50%, ${dy})`;
    }
  }
}
