import './styles.css';
import { tileToScreen } from './engine/iso';
import { findPath } from './engine/pathfinding';
import type { Pt } from './engine/types';
import { PROFILE } from './content/profile';
import { PROJECTS } from './content/projects';
import type { ProjectId } from './content/types';
import { BUILDINGS, GRID, SPAWN, isBlocked, type Building } from './world/map';
import { BUILDING_HEIGHT } from './world/buildings';
import { Character } from './world/character';
import type { Target } from './world/picking';
import { Renderer, buildingLabelAnchor, characterHeadAnchor } from './render/renderer';
import { attachInput } from './input/input';
import { Panel } from './ui/panel';
import { Labels } from './ui/labels';
import { ProjectList } from './ui/list';
import { mountHud } from './ui/hud';
import { parseHash, toHash, type Route } from './ui/route';
import { el } from './ui/dom';
import { characterStatus } from './ui/status';
import { chooseBubblePlacement, type Rect } from './ui/placement';
import { SeaNotes } from './ui/sea';
import { SEA_NOTES } from './world/sea';

const overlay = document.getElementById('overlay')!;
const canvas = document.getElementById('town') as HTMLCanvasElement;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const buildingOf = (id: ProjectId | 'home') => BUILDINGS.find((b) => b.id === id)!;
const projectOf = (id: ProjectId) => PROJECTS.find((p) => p.id === id)!;

function setHash(hash: string | null): void {
  history.replaceState(null, '', hash ?? `${location.pathname}${location.search}`);
}

// ---- game state -------------------------------------------------------------
let renderer: Renderer | null = null;
let labels: Labels | null = null;
let seaNotes: SeaNotes | null = null;
const character = new Character(SPAWN);
let hover: string | null = null;
let pending: { route: Route; opener?: HTMLElement } | null = null;
let bubble: HTMLElement | null = null;
let bubbleText: HTMLElement | null = null;
let startBtn: HTMLElement | null = null;
let greeted = false;
let destination: string | null = null;
let reading: string | null = null;
let tip = 0;
const touchScreen = window.matchMedia('(pointer: coarse)').matches;
let raf = 0;
let last = 0;

// ---- UI -------------------------------------------------------------------
const panel = new Panel(overlay, {
  onClose: () => {
    setHash(null);
    reading = null;
    updateBubble();
    syncInset();
  },
  onNext: (id) => {
    const i = PROJECTS.findIndex((p) => p.id === id);
    const next = PROJECTS[(i + 1) % PROJECTS.length]!;
    showRoute({ kind: 'project', id: next.id, tab: 'overview' }, labels?.element(next.id));
  },
  onPrev: (id) => {
    const i = PROJECTS.findIndex((p) => p.id === id);
    const prev = PROJECTS[(i + PROJECTS.length - 1) % PROJECTS.length]!;
    showRoute({ kind: 'project', id: prev.id, tab: 'overview' }, labels?.element(prev.id));
  },
  onTab: (id, tab) => setHash(toHash({ kind: 'project', id, tab })),
});

const list = new ProjectList(
  overlay,
  PROJECTS,
  // The list stays open underneath the panel, so closing the panel returns to the card.
  (id, card) => showRoute({ kind: 'project', id, tab: 'overview' }, card),
  (card) => showRoute({ kind: 'home' }, card),
);

mountHud(overlay, PROFILE, {
  onList: (btn) => list.show(btn),
  onHome: (btn) => showRoute({ kind: 'home' }, btn),
});

const nameOf = (route: Route) => buildingOf(route.kind === 'home' ? 'home' : route.id).label;

function openPanel(route: Route, opener?: HTMLElement): void {
  if (route.kind === 'home') panel.openProfile(PROFILE, opener);
  else panel.openProject(projectOf(route.id), route.tab, opener);
  setHash(toHash(route));
  reading = nameOf(route);
  destination = null;
  updateBubble();
  syncInset();
}

/** Keep the speech bubble's text in sync with what the character is doing. */
function updateBubble(): void {
  if (!bubbleText) return;
  const text = characterStatus({ moving: character.isMoving(), destination, reading, tip, touch: touchScreen, greeted });
  if (bubbleText.textContent !== text) {
    bubbleText.textContent = text;
    invalidate(); // size changed: re-run placement
  }
}

/** On wide screens the side panel covers the right of the map, so re-centre the town in what is left. */
function syncInset(): void {
  if (!renderer) return;
  const panelEl = overlay.querySelector<HTMLElement>('.panel');
  const wide = window.innerWidth > 700;
  renderer.setInsetRight(panel.isOpen() && wide && panelEl ? panelEl.offsetWidth + 24 : 0);
  invalidate();
}

/** Jump straight to a route: character to the door, panel open. */
function showRoute(route: Route, opener?: HTMLElement): void {
  if (renderer) {
    character.teleport(buildingOf(route.kind === 'home' ? 'home' : route.id).door);
    pending = null;
    renderer.resumeFollow();
    dismissHint();
    invalidate();
  }
  openPanel(route, opener);
}

const routeFor = (b: Building): Route => (b.id === 'home' ? { kind: 'home' } : { kind: 'project', id: b.id, tab: 'overview' });

function walkTo(goal: Pt, then: { route: Route; opener?: HTMLElement } | null): void {
  dismissHint();
  if (reducedMotion.matches) {
    character.teleport(goal);
    pending = null;
    if (then) openPanel(then.route, then.opener);
    invalidate();
    return;
  }
  const path = findPath(GRID, character.anchor(), goal);
  if (path === null || (path.length === 0 && !character.isMoving())) {
    pending = null;
    if (then) openPanel(then.route, then.opener);
    return;
  }
  character.setPath(path);
  pending = then;
  destination = then ? nameOf(then.route) : null;
  updateBubble();
  renderer?.resumeFollow();
  invalidate();
}

function onTarget(t: Target, opener?: HTMLElement): void {
  if (t.kind === 'building') {
    walkTo(t.building.door, { route: routeFor(t.building), opener: opener ?? labels?.element(t.building.id) });
  } else {
    walkTo(t.tile, null);
  }
}

function invalidate(): void {
  if (!raf && renderer) raf = requestAnimationFrame(frame);
}

function focusPoint(): Pt {
  const t = tileToScreen(character.pos.x, character.pos.y);
  return { x: t.sx, y: t.sy };
}

function frame(now: number): void {
  raf = 0;
  const r = renderer;
  if (!r) return;
  const dt = last ? Math.min(now - last, 50) : 16;
  last = now;
  if (character.update(dt) === 'arrived') {
    destination = null;
    if (pending) {
      const p = pending;
      pending = null;
      openPanel(p.route, p.opener);
    }
    updateBubble();
  }
  const easing = r.follow(focusPoint(), dt, reducedMotion.matches);
  r.draw({ character, hover, timeMs: now });
  labels?.position((b) => {
    const a = buildingLabelAnchor(b, BUILDING_HEIGHT[b.kind]);
    return r.worldToCss(a.x, a.y);
  });
  seaNotes?.position((x, y) => r.worldToCss(x, y));
  if (bubble) placeBubble(r, bubble);
  if (character.isMoving() || easing) invalidate();
  else last = 0;
}

/** Above the head by default; flip under the feet when that would cover a building label or sea note. */
function placeBubble(r: Renderer, el: HTMLElement): void {
  const headW = characterHeadAnchor(character);
  const head = r.worldToCss(headW.x, headW.y);
  const t = tileToScreen(character.pos.x, character.pos.y);
  const feet = r.worldToCss(t.sx, t.sy + 14);
  const w = el.offsetWidth;
  const h = el.offsetHeight;
  const above: Rect = { x: head.x - w / 2, y: head.y - 12 - h, w, h };
  const below: Rect = { x: feet.x - w / 2, y: feet.y + 12, w, h };
  const obstacles: Rect[] = [...overlay.querySelectorAll<HTMLElement>('.label:not(.offscreen), .sea-note')].map((n) => {
    const b = n.getBoundingClientRect();
    return { x: b.left, y: b.top, w: b.width, h: b.height };
  });
  const place = chooseBubblePlacement(above, below, obstacles);
  const p = place === 'above' ? above : below;
  el.classList.toggle('below', place === 'below');
  el.style.transform = `translate(${Math.round(p.x)}px, ${Math.round(p.y)}px)`;
}

/** First interaction: drop the greeting and the "Start with ViVi" button; the bubble stays. */
function dismissHint(): void {
  greeted = true;
  startBtn?.remove();
  startBtn = null;
  updateBubble();
}

function startGame(): void {
  const r = new Renderer(canvas);
  renderer = r;
  seaNotes = new SeaNotes(overlay, SEA_NOTES);
  labels = new Labels(overlay, BUILDINGS, (b, btn) => onTarget({ kind: 'building', building: b }, btn));
  const start = el('button', { class: 'btn small primary', type: 'button' }, ['Start with ViVi →']);
  start.addEventListener('click', () => onTarget({ kind: 'building', building: buildingOf('vivi') }, labels?.element('vivi')));
  startBtn = start;
  bubbleText = el('span', { class: 'bubble-text' });
  bubble = el('div', { class: 'bubble', role: 'status' }, [bubbleText, start]);
  overlay.append(bubble);
  updateBubble();
  // While idle, the character cycles through short usage tips.
  window.setInterval(() => {
    if (!greeted || character.isMoving() || reading) return;
    tip += 1;
    updateBubble();
  }, 4500);

  const resize = () => {
    r.resize(window.innerWidth, window.innerHeight, window.devicePixelRatio || 1);
    syncInset();
    r.follow(focusPoint(), 0, true);
    invalidate();
  };
  window.addEventListener('resize', resize);
  window.addEventListener('orientationchange', resize);
  resize();

  attachInput(canvas, {
    toWorld: (cx, cy) => r.cssToWorld(cx, cy),
    from: () => character.anchor(),
    onTarget: (t) => onTarget(t),
    onHover: (id) => {
      if (id === hover) return;
      hover = id;
      labels?.setHover(id);
      invalidate();
    },
    onPan: (dx, dy) => {
      r.panBy(dx, dy);
      invalidate();
    },
    onStep: (dx, dy) => {
      const a = character.anchor();
      const next = { x: a.x + dx, y: a.y + dy };
      if (!isBlocked(next.x, next.y)) walkTo(next, null);
    },
    onEscape: () => {
      if (panel.isOpen()) panel.close();
      else if (list.isOpen()) list.hide();
    },
  });

  // The tower light blinks slowly without keeping a full animation loop alive.
  window.setInterval(() => {
    if (document.visibilityState === 'visible') invalidate();
  }, 600);
}

// ---- boot -----------------------------------------------------------------
try {
  startGame();
} catch {
  renderer = null;
  document.body.classList.add('no-canvas');
  list.disableExplore();
  list.setNotice('This browser cannot draw the pixel town, so here is the list view instead.');
  list.show();
}

// Phones (and ?view=list) start in the list: recruiters opening the link from LinkedIn get the content first.
const phone = window.matchMedia('(max-width: 700px)').matches;
if (new URLSearchParams(location.search).get('view') === 'list' || (phone && !location.hash)) list.show();

const initial = parseHash(location.hash);
if (initial) showRoute(initial);

window.addEventListener('hashchange', () => {
  const r = parseHash(location.hash);
  if (r) showRoute(r);
});
