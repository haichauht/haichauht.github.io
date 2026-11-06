import type { Project, ProjectId } from '../content/types';
import { el } from './dom';

/** Full-screen project list: the no-game way to read everything. */
export class ProjectList {
  private node: HTMLElement;
  private opener: HTMLElement | null = null;
  private inerted: HTMLElement[] = [];

  constructor(root: HTMLElement, projects: Project[], onOpen: (id: ProjectId, el: HTMLElement) => void, onAbout: (el: HTMLElement) => void, notice?: string) {
    const close = el('button', { class: 'close', type: 'button', 'aria-label': 'Close project list' }, ['✕']);
    close.addEventListener('click', () => this.hide());
    const explore = el('button', { class: 'btn primary explore', type: 'button' }, ['Explore the pixel town']);
    explore.addEventListener('click', () => this.hide());
    const about = el('button', { class: 'card about', type: 'button', 'data-accent': 'home' }, [
      el('span', { class: 'eyebrow' }, ['About']),
      el('strong', {}, ['Chau’s Home']),
      el('span', {}, ['Summary, skills, contacts and CV']),
    ]);
    about.addEventListener('click', () => onAbout(about));
    const cards = projects.map((p) => {
      const card = el('button', { class: 'card', type: 'button', 'data-accent': p.building }, [
        el('span', { class: 'eyebrow' }, [el('span', { class: 'badge', 'data-cat': p.category }, [p.category]), ` ${p.period}`]),
        el('strong', {}, [p.title]),
        el('span', {}, [p.subtitle]),
        el('span', { class: 'card-stats' }, p.highlights.slice(0, 2).map((h) => el('em', {}, [`${h.value} ${h.label}`]))),
      ]);
      card.addEventListener('click', () => onOpen(p.id, card));
      return card;
    });
    this.node = el('section', { class: 'list', 'aria-labelledby': 'list-title', hidden: true }, [
      el('header', { class: 'list-head' }, [el('h2', { id: 'list-title' }, ['Projects']), el('div', { class: 'list-actions' }, [explore, close])]),
      notice ? el('p', { class: 'notice' }, [notice]) : null,
      el('div', { class: 'cards' }, [...cards, about]),
    ]);
    this.node.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !document.querySelector('.panel')) this.hide();
    });
    root.append(this.node);
  }

  /** Show the list; everything else in the overlay except panels becomes inert until hide(). */
  show(opener?: HTMLElement): void {
    if (opener) this.opener = opener;
    this.node.hidden = false;
    const parent = this.node.parentElement;
    if (parent) {
      this.inerted = [...parent.children].filter(
        (c): c is HTMLElement => c instanceof HTMLElement && c !== this.node && !c.classList.contains('panel') && !c.hasAttribute('inert'),
      );
      for (const c of this.inerted) c.setAttribute('inert', '');
    }
    this.node.querySelector<HTMLElement>('#list-title')?.setAttribute('tabindex', '-1');
    this.node.querySelector<HTMLElement>('#list-title')?.focus();
  }

  hide(): void {
    if (this.node.hidden) return;
    this.node.hidden = true;
    for (const c of this.inerted) c.removeAttribute('inert');
    this.inerted = [];
    const opener = this.opener;
    this.opener = null;
    if (opener && opener.isConnected) opener.focus();
  }

  isOpen(): boolean {
    return !this.node.hidden;
  }

  /** Without a playable town the list is the whole site, so drop the way back into the map. */
  disableExplore(): void {
    this.node.querySelector('.explore')?.remove();
  }

  setNotice(text: string): void {
    const p = el('p', { class: 'notice' }, [text]);
    this.node.querySelector('.notice')?.remove();
    this.node.querySelector('.list-head')?.after(p);
  }
}
