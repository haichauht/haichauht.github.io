import type { Profile } from '../content/types';
import { el } from './dom';

export function mountHud(root: HTMLElement, profile: Profile, h: { onList(opener: HTMLElement): void; onHome(opener: HTMLElement): void }): void {
  const list = el('button', { class: 'btn primary', type: 'button' }, ['List view']);
  list.addEventListener('click', () => h.onList(list));
  const home = el('button', { class: 'btn', type: 'button' }, ['About']);
  home.addEventListener('click', () => h.onHome(home));
  root.append(
    el('header', { class: 'hud' }, [
      el('div', { class: 'brand' }, [
        el('h1', {}, [profile.name]),
        el('p', {}, [`${profile.title} · ${profile.tagline}`]),
        el('ul', { class: 'brand-links' }, [
          el('li', {}, [el('a', { href: profile.cvUrl, download: true }, ['CV (PDF)'])]),
          el('li', {}, [el('a', { href: profile.contacts.github, target: '_blank', rel: 'noopener' }, ['GitHub'])]),
          el('li', {}, [el('a', { href: profile.contacts.linkedin, target: '_blank', rel: 'noopener' }, ['LinkedIn'])]),
          el('li', {}, [el('a', { href: `mailto:${profile.contacts.email}` }, [profile.contacts.email])]),
        ]),
      ]),
      el('nav', { 'aria-label': 'Site' }, [list, home]),
    ]),
  );
}
