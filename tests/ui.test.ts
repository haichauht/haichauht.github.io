// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderDiagram } from '../src/ui/diagram';
import { Panel, type PanelHandlers } from '../src/ui/panel';
import { PROJECTS } from '../src/content/projects';
import { PROFILE } from '../src/content/profile';

const vivi = PROJECTS.find((p) => p.id === 'vivi')!;
const gsoft = PROJECTS.find((p) => p.id === 'gsoft')!;

describe('renderDiagram', () => {
  it('renders one row per layer with arrows between rows', () => {
    const el = renderDiagram(vivi.architecture);
    expect(el.querySelectorAll('.row')).toHaveLength(vivi.architecture.rows.length);
    expect(el.querySelectorAll('.arrow')).toHaveLength(vivi.architecture.rows.length - 1);
    expect(el.textContent).toContain('BookingService');
    expect(el.textContent).toContain('Business rules, OTP');
    expect(el.querySelectorAll('.notes li')).toHaveLength(vivi.architecture.notes.length);
  });
});

describe('Panel', () => {
  let root: HTMLElement;
  let handlers: { [K in keyof PanelHandlers]: ReturnType<typeof vi.fn<PanelHandlers[K]>> };
  let panel: Panel;

  beforeEach(() => {
    document.body.innerHTML = '<button id="opener">open</button><div id="root"></div>';
    root = document.getElementById('root')!;
    handlers = { onClose: vi.fn<PanelHandlers['onClose']>(), onNext: vi.fn<PanelHandlers['onNext']>(), onPrev: vi.fn<PanelHandlers['onPrev']>(), onTab: vi.fn<PanelHandlers['onTab']>() };
    panel = new Panel(root, handlers);
  });

  it('opens on the overview tab', () => {
    panel.openProject(vivi, 'overview');
    expect(panel.isOpen()).toBe(true);
    expect(root.querySelector('[role="dialog"] h2')?.textContent).toBe(vivi.title);
    expect(root.querySelector('[role="tab"][aria-selected="true"]')?.textContent).toBe('Overview');
    expect(root.textContent).toContain('57/57');
  });

  it('switches to the architecture tab', () => {
    panel.openProject(vivi, 'overview');
    const tab = [...root.querySelectorAll<HTMLButtonElement>('[role="tab"]')].find((t) => t.textContent === 'Architecture')!;
    tab.click();
    expect(root.querySelector('.diagram')).not.toBeNull();
    expect(handlers.onTab).toHaveBeenCalledWith('vivi', 'architecture');
  });

  it('shows the code note when there is no repository', () => {
    panel.openProject(gsoft, 'code');
    expect(root.textContent).toContain('Company internal code');
    expect(root.querySelectorAll('.links a')).toHaveLength(0);
  });

  it('Esc closes and restores focus', () => {
    const opener = document.getElementById('opener') as HTMLButtonElement;
    panel.openProject(vivi, 'overview', opener);
    root.querySelector<HTMLElement>('[role="dialog"]')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(panel.isOpen()).toBe(false);
    expect(handlers.onClose).toHaveBeenCalled();
    expect(document.activeElement).toBe(opener);
  });

  it('open replaces content', () => {
    panel.openProject(vivi, 'overview');
    panel.openProject(gsoft, 'overview');
    expect(root.querySelectorAll('[role="dialog"]')).toHaveLength(1);
    expect(root.querySelector('[role="dialog"] h2')?.textContent).toBe(gsoft.title);
  });

  it('next button asks for the following project', () => {
    panel.openProject(vivi, 'overview');
    root.querySelector<HTMLButtonElement>('.next')!.click();
    expect(handlers.onNext).toHaveBeenCalledWith('vivi');
  });

  it('renders the profile with contacts', () => {
    panel.openProfile(PROFILE);
    expect(root.querySelector('[role="dialog"] h2')?.textContent).toBe(PROFILE.name);
    expect(root.querySelector('a[href^="mailto:"]')).not.toBeNull();
    expect(root.querySelector(`a[href="${PROFILE.cvUrl}"]`)).not.toBeNull();
  });
});

import { ProjectList } from '../src/ui/list';

describe('ProjectList', () => {
  it('makes the rest of the overlay inert while open and restores focus on hide', () => {
    document.body.innerHTML = '<div id="ov"><header class="hud"><button id="listBtn">Project list</button></header><div class="labels"></div></div>';
    const ov = document.getElementById('ov')!;
    const list = new ProjectList(ov, PROJECTS, () => {}, () => {});
    const btn = document.getElementById('listBtn') as HTMLButtonElement;
    list.show(btn);
    expect(ov.querySelector('.hud')!.hasAttribute('inert')).toBe(true);
    expect(ov.querySelector('.labels')!.hasAttribute('inert')).toBe(true);
    list.hide();
    expect(ov.querySelector('.hud')!.hasAttribute('inert')).toBe(false);
    expect(document.activeElement).toBe(btn);
  });

  it('passes the clicked card as the opener and stays open underneath', () => {
    document.body.innerHTML = '<div id="ov"></div>';
    const ov = document.getElementById('ov')!;
    let opener: HTMLElement | null = null;
    const list = new ProjectList(ov, PROJECTS, (_id, el) => (opener = el), () => {});
    list.show();
    const card = ov.querySelector<HTMLButtonElement>('.card')!;
    card.click();
    expect(opener).toBe(card);
    expect(list.isOpen()).toBe(true);
  });
});

import { Labels } from '../src/ui/labels';
import { BUILDINGS } from '../src/world/map';

describe('recruiter feedback: UI', () => {
  it('labels show a tagline and a category badge', () => {
    document.body.innerHTML = '<div id="ov"></div>';
    new Labels(document.getElementById('ov')!, BUILDINGS, () => {});
    const vivi = document.querySelector('.label[data-id="vivi"]')!;
    expect(vivi.textContent).toContain('AI booking agent');
    expect(vivi.querySelector('.badge')?.textContent).toBe('Program');
  });

  it('overview shows my role, lessons and links; footer has previous and next', () => {
    document.body.innerHTML = '<div id="root"></div>';
    const onPrev = vi.fn();
    const p = new Panel(document.getElementById('root')!, { onClose: () => {}, onNext: () => {}, onPrev, onTab: () => {} });
    p.openProject(vivi, 'overview');
    const text = document.body.textContent!;
    expect(text).toContain('My role');
    expect(text).toContain(vivi.myRole![0]!);
    expect(text).toContain('Lessons learned');
    expect(document.querySelectorAll('.quick-links a').length).toBe(vivi.links.length);
    document.querySelector<HTMLButtonElement>('.prev')!.click();
    expect(onPrev).toHaveBeenCalledWith('vivi');
  });

  it('project list offers a way into the town', () => {
    document.body.innerHTML = '<div id="ov"></div>';
    const list = new ProjectList(document.getElementById('ov')!, PROJECTS, () => {}, () => {});
    list.show();
    document.querySelector<HTMLButtonElement>('.explore')!.click();
    expect(list.isOpen()).toBe(false);
  });
});

describe('panel over the list', () => {
  it('marks its root while open so the list can make room for it', () => {
    document.body.innerHTML = '<div id="root"></div>';
    const root = document.getElementById('root')!;
    const p = new Panel(root, { onClose: () => {}, onNext: () => {}, onPrev: () => {}, onTab: () => {} });
    p.openProject(vivi, 'overview');
    expect(root.classList.contains('has-panel')).toBe(true);
    p.close();
    expect(root.classList.contains('has-panel')).toBe(false);
  });
});
