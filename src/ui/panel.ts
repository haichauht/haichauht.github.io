import { TABS, type Profile, type Project, type ProjectId, type TabId } from '../content/types';
import { renderDiagram } from './diagram';
import { el } from './dom';

const TAB_LABEL: Record<TabId, string> = { overview: 'Overview', architecture: 'Architecture', code: 'Code' };

export type PanelHandlers = {
  onClose(): void;
  onNext(id: ProjectId): void;
  onPrev(id: ProjectId): void;
  onTab(id: ProjectId, tab: TabId): void;
};

export class Panel {
  private dialog: HTMLElement | null = null;
  private opener: HTMLElement | null = null;

  constructor(private root: HTMLElement, private h: PanelHandlers) {}

  isOpen(): boolean {
    return this.dialog !== null;
  }

  openProject(p: Project, tab: TabId, opener?: HTMLElement): void {
    const body = el('div', { class: 'panel-body', role: 'tabpanel', id: 'panel-tabpanel', tabindex: '0' });
    const tabs = TABS.map((t) =>
      el('button', { role: 'tab', type: 'button', id: `tab-${t}`, 'aria-controls': 'panel-tabpanel', 'aria-selected': String(t === tab), tabindex: t === tab ? '0' : '-1' }, [TAB_LABEL[t]]),
    );
    const select = (t: TabId, focus: boolean) => {
      tabs.forEach((b, i) => {
        const on = TABS[i] === t;
        b.setAttribute('aria-selected', String(on));
        b.tabIndex = on ? 0 : -1;
        if (on && focus) b.focus();
      });
      body.setAttribute('aria-labelledby', `tab-${t}`);
      body.replaceChildren(this.renderTab(p, t));
      body.scrollTop = 0;
    };
    tabs.forEach((b, i) => {
      b.addEventListener('click', () => {
        select(TABS[i]!, false);
        this.h.onTab(p.id, TABS[i]!);
      });
    });
    const tablist = el('div', { role: 'tablist', 'aria-label': 'Project sections' }, tabs);
    tablist.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const cur = tabs.findIndex((b) => b.getAttribute('aria-selected') === 'true');
      const next = TABS[(cur + (e.key === 'ArrowRight' ? 1 : TABS.length - 1)) % TABS.length]!;
      select(next, true);
      this.h.onTab(p.id, next);
      e.preventDefault();
    });

    const prev = el('button', { class: 'prev btn', type: 'button' }, ['← Previous']);
    prev.addEventListener('click', () => this.h.onPrev(p.id));
    const next = el('button', { class: 'next btn', type: 'button' }, ['Next project →']);
    next.addEventListener('click', () => this.h.onNext(p.id));

    this.mount(
      [el('p', { class: 'eyebrow' }, [el('span', { class: 'badge', 'data-cat': p.category }, [p.category]), ` ${p.period} · ${p.subtitle}`]), el('h2', { id: 'panel-title', tabindex: '-1' }, [p.title])],
      [tablist, body, el('footer', { class: 'panel-foot' }, [prev, next])],
      opener,
      p.building,
    );
    select(tab, false);
  }

  openProfile(profile: Profile, opener?: HTMLElement): void {
    const c = profile.contacts;
    const body = el('div', { class: 'panel-body', tabindex: '0' }, [
      ...profile.summary.map((s) => el('p', {}, [s])),
      el('ul', { class: 'contacts' }, [
        el('li', {}, [el('a', { href: `mailto:${c.email}` }, [c.email])]),
        el('li', {}, [el('a', { href: `tel:${c.phone.replace(/\s+/g, '')}` }, [c.phone])]),
        el('li', {}, [el('a', { href: c.linkedin, target: '_blank', rel: 'noopener' }, ['LinkedIn'])]),
        el('li', {}, [el('a', { href: c.github, target: '_blank', rel: 'noopener' }, ['GitHub'])]),
      ]),
      el('a', { class: 'btn primary', href: profile.cvUrl, download: true }, ['Download CV (PDF)']),
      el('h3', { class: 'sub' }, ['Education']),
      el('p', {}, [el('strong', {}, [profile.education.school]), el('br'), `${profile.education.degree} · ${profile.education.period} · GPA ${profile.education.gpa}`]),
      el('h3', { class: 'sub' }, ['Skills']),
      ...profile.skills.map((g) =>
        el('div', { class: 'skill-group' }, [el('h4', {}, [g.group]), el('ul', { class: 'chips' }, g.items.map((i) => el('li', {}, [i])))]),
      ),
    ]);
    this.mount(
      [el('p', { class: 'eyebrow' }, [`${profile.title} · ${profile.location}`]), el('h2', { id: 'panel-title', tabindex: '-1' }, [profile.name])],
      [body],
      opener,
      'home',
    );
  }

  close(): void {
    if (!this.dialog) return;
    this.dialog.remove();
    this.dialog = null;
    this.root.classList.remove('has-panel');
    const opener = this.opener;
    this.opener = null;
    this.h.onClose();
    if (opener && opener.isConnected) opener.focus();
  }

  private mount(head: HTMLElement[], rest: HTMLElement[], opener: HTMLElement | undefined, accent: string): void {
    const keepOpener = this.dialog ? this.opener : null;
    this.dialog?.remove();
    const close = el('button', { class: 'close', type: 'button', 'aria-label': 'Close panel' }, ['✕']);
    close.addEventListener('click', () => this.close());
    const dialog = el('aside', { class: 'panel', role: 'dialog', 'aria-labelledby': 'panel-title', 'data-accent': accent }, [
      el('header', { class: 'panel-head' }, [el('div', {}, head), close]),
      ...rest,
    ]);
    dialog.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        this.close();
      }
    });
    this.root.append(dialog);
    this.root.classList.add('has-panel');
    this.dialog = dialog;
    this.opener = opener ?? keepOpener;
    dialog.querySelector<HTMLElement>('#panel-title')?.focus();
  }

  private renderTab(p: Project, tab: TabId): HTMLElement {
    if (tab === 'overview') {
      return el('div', {}, [
        el('p', { class: 'role' }, [p.role]),
        el('p', {}, [p.summary]),
        el(
          'ul',
          { class: 'stats' },
          p.highlights.map((s) => el('li', {}, [el('strong', {}, [s.value]), el('span', {}, [s.label])])),
        ),
        p.links.length
          ? el('div', { class: 'quick-links' }, p.links.map((l) => el('a', { class: 'btn small', href: l.url, target: '_blank', rel: 'noopener' }, [l.label, ' ↗'])))
          : null,
        p.myRole?.length ? el('h3', { class: 'sub' }, ['My role']) : null,
        p.myRole?.length ? el('ul', { class: 'bullets' }, p.myRole.map((r) => el('li', {}, [r]))) : null,
        el('h3', { class: 'sub' }, ['Stack']),
        el('ul', { class: 'chips' }, p.stack.map((s) => el('li', {}, [s]))),
        p.lessons?.length ? el('h3', { class: 'sub' }, ['Lessons learned']) : null,
        p.lessons?.length ? el('ul', { class: 'bullets' }, p.lessons.map((r) => el('li', {}, [r]))) : null,
      ]);
    }
    if (tab === 'architecture') return renderDiagram(p.architecture);
    return el('div', {}, [
      p.codeNote ? el('p', { class: 'code-note' }, [p.codeNote]) : null,
      p.links.length
        ? el(
            'ul',
            { class: 'links' },
            p.links.map((l) =>
              el('li', {}, [el('a', { href: l.url, target: '_blank', rel: 'noopener' }, [l.label, ' ↗']), el('span', {}, [l.note])]),
            ),
          )
        : null,
    ]);
  }
}
