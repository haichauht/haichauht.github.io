import type { Pt } from '../engine/types';
import type { Building } from '../world/map';
import { el } from './dom';
import { PROJECTS } from '../content/projects';

/** One focusable button per building, positioned over the canvas. */
export class Labels {
  private buttons = new Map<string, HTMLButtonElement>();

  constructor(root: HTMLElement, private buildings: Building[], onActivate: (b: Building, el: HTMLElement) => void) {
    const layer = el('div', { class: 'labels' });
    for (const b of buildings) {
      const p = PROJECTS.find((x) => x.id === b.id);
      const btn = el('button', { class: 'label', type: 'button', 'data-id': b.id, 'data-accent': b.kind }, [
        el('span', { class: 'label-top' }, [
          el('span', { class: 'label-name' }, [b.label]),
          p ? el('span', { class: 'badge', 'data-cat': p.category }, [p.category]) : null,
        ]),
        el('span', { class: 'label-tag' }, [p ? p.tagline : 'About · skills · CV']),
      ]);
      btn.addEventListener('click', () => onActivate(b, btn));
      this.buttons.set(b.id, btn);
      layer.append(btn);
    }
    root.append(layer);
  }

  position(toCss: (b: Building) => Pt): void {
    const w = window.innerWidth;
    const h = window.innerHeight;
    for (const b of this.buildings) {
      const btn = this.buttons.get(b.id)!;
      const p = toCss(b);
      btn.style.transform = `translate(${Math.round(p.x)}px, ${Math.round(p.y)}px) translate(-50%, -100%)`;
      btn.classList.toggle('offscreen', p.x < -80 || p.y < -10 || p.x > w + 80 || p.y > h + 40);
    }
  }

  setHover(id: string | null): void {
    for (const [bid, btn] of this.buttons) btn.classList.toggle('hover', bid === id);
  }

  element(id: string): HTMLButtonElement | undefined {
    return this.buttons.get(id);
  }
}
