import type { Profile } from '../content/types';
import { el } from './dom';

export function mountHud(root: HTMLElement, profile: Profile, h: { onList(opener: HTMLElement): void; onHome(opener: HTMLElement): void }): void {
  const list = el('button', { class: 'btn', type: 'button' }, ['Project list']);
  list.addEventListener('click', () => h.onList(list));
  const home = el('button', { class: 'btn', type: 'button' }, ['About']);
  home.addEventListener('click', () => h.onHome(home));
  root.append(
    el('header', { class: 'hud' }, [
      el('div', { class: 'brand' }, [el('h1', {}, [profile.name]), el('p', {}, [`${profile.title} · ${profile.tagline}`])]),
      el('nav', { 'aria-label': 'Site' }, [
        list,
        home,
        el('a', { class: 'btn', href: profile.contacts.github, target: '_blank', rel: 'noopener' }, ['GitHub']),
        el('a', { class: 'btn', href: profile.contacts.linkedin, target: '_blank', rel: 'noopener' }, ['LinkedIn']),
        el('a', { class: 'btn primary', href: profile.cvUrl, download: true }, ['CV']),
      ]),
    ]),
  );
}
