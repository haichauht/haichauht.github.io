# Chau's AI Town Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** An isometric pixel-art town where the visitor walks a character to buildings that open Overview / Architecture / Code panels for Chau's six projects.

**Architecture:** Vite + TypeScript, no engine. Pure modules (iso math, A*, map, character, scale, picking, routes) are unit-tested; a Canvas 2D renderer draws code-defined pixel art into a low-res buffer scaled by an integer device-pixel factor; an HTML overlay (HUD, building label buttons, panel, list) renders content from typed data files.

**Tech Stack:** Vite, TypeScript (strict), Vitest + happy-dom, Canvas 2D, Google Fonts (Pixelify Sans, Inter), GitHub Pages via Actions.

**Spec:** `docs/superpowers/specs/2026-11-06-pixel-town-portfolio-design.md`

## Global Constraints

- Tile diamond 32×16; `sx = (x − y)·16`, `sy = (x + y)·8` (tile top vertex). Map 22×22.
- Art pixel = 2 CSS px when viewport ≥ 700 CSS px wide, 1 CSS px below; larger integer CSS scale if the whole map fits; device scale is an integer.
- No external image assets; no VinFast/VinUni/GSoft logos.
- All copy in English. No `[điền`, `TODO`, `TBD` in content. Team vs own work, "coursework", "simulated data" stated as in the spec §7.
- Numbers verbatim: ViVi 57/57, $0.0016/booking, 300 test cases; VRIC AUC 0.700→0.727, NDCG@10 0.747→0.787; ViQuAD F1 0.80 / EM 0.64; GSoft 4 OCR engines, 5 platforms.
- JS+CSS gzip < 200 KB. Redraw only while something changes.
- `prefers-reduced-motion`: teleport, no camera easing.
- Nothing is pushed to GitHub without asking the user.

## Review Focus

1. Clicking a second building while walking: character keeps a continuous position and ends at the new door → Task 6 test `retargets mid-step`.
2. Phone portrait 390×844 @3x and window resize: scale 3, labels follow → Task 7 test `phone portrait scale`.
3. Unknown deep link `#project/nope` or bad tab: ignored, map opens → Task 9 test `rejects unknown ids`.
4. Click on a tree / water / building-less blocked tile: walk to nearest walkable tile → Task 2 test `nearestWalkable`, Task 8 test `blocked tile resolves`.
5. Esc or opening another building while a panel is open: panel swaps content; on close focus returns to the opener → Task 9 tests `Esc closes and restores focus`, `open replaces content`.

## File Structure

```
index.html                     shell: canvas, #overlay, fonts
src/main.ts                    wiring, RAF loop, hash routing, hint, fallback
src/styles.css                 tokens + pixel UI
src/engine/types.ts            Pt
src/engine/iso.ts              tile↔screen, pickTile
src/engine/pathfinding.ts      Grid, findPath, nearestWalkable
src/engine/pixels.ts           PALETTE, parseSprite, makeSprite, flipRows
src/content/types.ts           Project, Profile, BuildingKind, TabId
src/content/projects.ts        PROJECTS
src/content/profile.ts         PROFILE
src/world/map.ts               MAP_W/H, BUILDINGS, SPAWN, tiles, DECOR, isBlocked, GRID, buildingAt
src/world/sprites.ts           character frames, decor sprites (pixel rows)
src/world/buildings.ts         BUILDING_HEIGHT, drawBuilding, buildingHit
src/world/depth.ts             depthKey
src/world/character.ts         Character
src/world/picking.ts           pickTarget
src/render/scale.ts            computeScale
src/render/renderer.ts         Renderer (buffer, camera, draw, coord conversion)
src/input/input.ts             pointer/keyboard → callbacks
src/ui/route.ts                parseHash, toHash
src/ui/diagram.ts              renderDiagram
src/ui/panel.ts                Panel
src/ui/labels.ts               Labels (building buttons)
src/ui/list.ts                 ProjectList overlay
src/ui/hud.ts                  mountHud
public/Huynh-Thi-Hai-Chau-CV.pdf
tests/*.test.ts
.github/workflows/deploy.yml, README.md
```

---

### Task 1: Scaffold + isometric math

**Files:** Create `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `src/main.ts` (placeholder), `src/engine/types.ts`, `src/engine/iso.ts`, `tests/iso.test.ts`, `.gitignore`

**Interfaces — Produces:**
- `type Pt = { x: number; y: number }`
- `TILE_W = 32`, `TILE_H = 16`
- `tileToScreen(x: number, y: number): { sx: number; sy: number }` (top vertex)
- `screenToTile(sx: number, sy: number): Pt` (fractional)
- `pickTile(sx: number, sy: number): Pt` (floored)

- [ ] **Step 1:** `npm init -y`; dev deps `vite typescript vitest happy-dom`; scripts `dev`, `build` (`tsc --noEmit && vite build`), `preview`, `test` (`vitest run`). `vite.config.ts`: `base: './'`, vitest `environment: 'node'` (UI tests opt in with `// @vitest-environment happy-dom`). tsconfig strict, `noUncheckedIndexedAccess`.
- [ ] **Step 2: Failing tests** `tests/iso.test.ts`:
  - `tileToScreen(0,0)` → `{sx:0, sy:0}`; `tileToScreen(3,1)` → `{sx:32, sy:32}`.
  - round trip: for x,y in 0..21, `pickTile(sx, sy + 8)` of the tile centre equals `{x,y}`.
  - edges: `pickTile(sx − 15, sy + 8)` and `pickTile(sx + 15, sy + 8)` (just inside left/right vertex) → same tile; `pickTile(sx, sy + 0.5)` → same tile.
- [ ] **Step 3:** Run `npx vitest run tests/iso.test.ts` → FAIL (module missing).
- [ ] **Step 4:** Implement `iso.ts` (`x = (sx/16 + sy/8)/2`, `y = (sy/8 − sx/16)/2`).
- [ ] **Step 5:** Run → PASS. Commit `feat: scaffold vite project and iso math`.

### Task 2: Pathfinding

**Files:** Create `src/engine/pathfinding.ts`, `tests/pathfinding.test.ts`

**Interfaces — Produces:**
- `type Grid = { width: number; height: number; blocked(x: number, y: number): boolean }` (out of bounds counts as blocked)
- `findPath(grid: Grid, start: Pt, goal: Pt): Pt[] | null` — 4-neighbour A*, Manhattan heuristic; result excludes `start`, includes `goal`; `[]` if start equals goal; `null` if goal blocked or unreachable.
- `nearestWalkable(grid: Grid, target: Pt, from: Pt): Pt | null` — BFS rings outward from `target`; among tiles at the smallest ring distance pick the one closest (Manhattan) to `from`.

- [ ] **Step 1: Failing tests** on a 6×6 grid built from strings (`#` blocked):
  - open grid (0,0)→(3,2): length 5, every step Manhattan-adjacent, last = goal.
  - wall with gap forces detour; length equals hand-counted shortest.
  - goal enclosed → `null`; goal blocked → `null`; start = goal → `[]`.
  - `nearestWalkable`: target inside a 3×3 blocked block → returns an adjacent free tile nearest `from`; target already free → target.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement (binary-heap or sorted-array open set; grid ≤ 22×22 so array is fine). **Step 4:** Run → PASS. **Step 5:** Commit `feat: A* pathfinding and nearest walkable`.

### Task 3: Content data

**Files:** Create `src/content/types.ts`, `src/content/profile.ts`, `src/content/projects.ts`, `tests/content.test.ts`

**Interfaces — Produces:**
- `type ProjectId = 'vivi' | 'labs' | 'vric' | 'gsoft' | 'viquad' | 'ir'`
- `type BuildingKind = 'home' | 'showroom' | 'control' | 'tower' | 'office' | 'library' | 'court'`
- `type TabId = 'overview' | 'architecture' | 'code'`
- `Project` exactly as spec §8 with `id: ProjectId`, `building: BuildingKind`.
- `Profile = { name; title; location; summary: string[]; education: { school; degree; period; gpa }; skills: { group: string; items: string[] }[]; contacts: { email; phone; linkedin; github }; cvUrl: string }`
- `PROJECTS: Project[]` in order vivi, labs, vric, gsoft, viquad, ir; `PROFILE: Profile`.

Content decisions (write the copy from CV + notebook facts; these pin what each panel contains):

| id | building | role line | highlights | architecture rows (top → bottom) | links |
|---|---|---|---|---|---|
| vivi | showroom | AI Engineer · team project (T-053); owned guardrails, Internal Portal backend, evaluation | 57/57 regression task success (team) · $0.0016 LLM cost / booking · 300-case test set · 5-layer guardrails | Web chat + Internal Portal → FastAPI on Cloud Run (schema, HMAC conversation token, rate limit) → InputGuard → LangGraph classifier → booking skill ⇄ guarded tools / post-booking skill / sensitive-policy → tool guard (allowlist, ≤8 loops, ≤3 calls/msg) + OutputGuard (mask phones, secrets) → BookingService + role-scoped portal API → PostgreSQL 16 (+checkpoints) / Redis optional | Day 23 Metrics Pack, Day 25 Pricing & GTM; `codeNote` "Team repo not public" |
| labs | control | Coursework · individual (Day 10, 13) and team (Day 08, 17–18, 28) labs | 30→100/100 log validation · 0 PII leaks in 161 logs · 3 LLM providers · hybrid beats dense on 4/4 RAGAS metrics | request → FastAPI (correlation ID, JSON logs, PII masking) → LLM wrapper (OpenAI/Gemini/Claude) + hybrid retriever (dense + BM25 → RRF) → Langfuse (traces, prompt versions, rollback) → dashboard (latency, errors, cost, quality) + SLO alerts; note the Day 17→18→28 product track and Day 08 scope (full pipeline on personal branch; team build: generation, citations, Streamlit, RAGAS) | 6 lab repos (spec §7) with one-line notes |
| vric | tower | AI Researcher Intern · VRIC, VinUniversity · simulated data | Ads AUC 0.700→0.727 · Food NDCG@10 0.747→0.787 · 20k simulated users · 600+ tests | simulator (seed 42, 20k×8 weeks, 35 checks) → pretrain events / Food 80k requests / Ads 260k impressions → key:value tokenizer (≤512) → 4-layer Transformer (masked events + next action) → long/short-term embeddings → LightGBM + embeddings / frozen heads → week-8 eval (paired bootstrap CI, random-encoder control) | repo + folder pointers `src/simulation`, `src/foundation_input`, `src/models`, `src/downstream`, `src/evaluation` |
| gsoft | office | AI Engineer Intern · GSoft | 5 document formats · 4 OCR engines benchmarked · 5 chatbot platforms costed · versioned add/update/delete | PDF text / PDF scan→OCR / Word / Excel-CSV / web → NFC normalize + heading-aware chunks (≤1,400, overlap 120) → embeddings (OpenAI or MiniLM) → Milvus HNSW cosine + file-hash registry → Streamlit → top-k → LLM (OpenAI or Ollama) | none; `codeNote` "Company internal code" |
| viquad | library | Academic project | F1 0.80 · EM 0.64 · 35,000+ questions · 3 models | UIT-ViQuAD 2.0 → sliding window 512 / stride 128 → mBERT / XLM-R Base / XLM-R Large → start/end span head → best span vs null score → EM / F1 | none; `codeNote` "Source not public" + GitHub profile link |
| ir | court | Academic project · team of 3 | 24 legal texts · 2 model families · 2 smoothing methods · Vietnamese word segmentation | 24 consolidated legal texts → normalize → word segmentation (underthesea / pyvi) → legal stopwords → TF-IDF + cosine / query-likelihood LM (unigram, bigram) → Laplace vs interpolation → ranked documents | none; `codeNote` "Source not public" + GitHub profile link |

- [ ] **Step 1: Failing tests** `tests/content.test.ts`:
  - ids are exactly the six, unique, in order; buildings unique and none is `home`.
  - every string field reachable in each project and in `PROFILE` contains none of `[điền`, `TODO`, `TBD`, `lorem`.
  - `summary` has 2–4 sentences; `highlights.length` in 2..4; `architecture.rows.length ≥ 2`; every row has ≥1 node.
  - `links.length > 0 || codeNote` non-empty; every link url starts with `https://`.
  - `PROFILE.contacts.email` and `.phone` are plain values (no `mailto:`/`tel:` prefix — the HUD adds them); `.linkedin` and `.github` start with `https://`; `cvUrl` = `Huynh-Thi-Hai-Chau-CV.pdf`.
  - required numbers present: vivi text contains `57/57` and `$0.0016`; vric contains `0.700` and `0.727`; viquad contains `0.80`.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Write types and data. **Step 4:** Run → PASS. **Step 5:** Commit `feat: portfolio content data`.

### Task 4: World map

**Files:** Create `src/world/map.ts`, `tests/map.test.ts`

**Interfaces — Consumes:** `Grid`, `findPath` (T2); `BuildingKind`, `ProjectId` (T3). **Produces:**
- `MAP_W = 22`, `MAP_H = 22`
- `type Building = { id: ProjectId | 'home'; kind: BuildingKind; x: number; y: number; size: number; door: Pt; label: string }` (square footprints)
- `BUILDINGS: Building[]`, `SPAWN: Pt`
- `type TileKind = 'grass' | 'path' | 'plaza' | 'water'`; `tileAt(x, y): TileKind`
- `type Decor = { kind: 'tree' | 'lamp' | 'flowers' | 'bench'; x: number; y: number }`; `DECOR: Decor[]` (`flowers` walkable, others block)
- `isBlocked(x, y): boolean`, `GRID: Grid`, `buildingAt(x, y): Building | null`

Fixed layout (x, y, size → door):

| id | kind | origin | size | door |
|---|---|---|---|---|
| vivi | showroom | (9, 9) | 4 | (11, 13) |
| ir | court | (2, 6) | 3 | (5, 7) |
| vric | tower | (6, 2) | 3 | (7, 5) |
| gsoft | office | (4, 14) | 3 | (7, 15) |
| labs | control | (14, 4) | 3 | (15, 7) |
| viquad | library | (10, 16) | 3 | (13, 17) |
| home | home | (16, 10) | 3 | (17, 13) |

`SPAWN = (17, 14)`. Plaza: ring x,y ∈ 8..13 outside the ViVi footprint. Water: border ring (x or y ∈ {0, 21}) plus pond x ∈ 16..19, y ∈ 16..19. Path tiles: for each door, carve `findPath` over a grid that blocks only buildings and water, from door to tile (11, 13) (stop when reaching plaza); mark as `path`. Decor: hand-placed list of ~30 trees along the inner border and between buildings, 6 lamps beside plaza corners, flowers near home; must avoid path/plaza/doors.

- [ ] **Step 1: Failing tests:**
  - footprints inside 1..20, pairwise non-overlapping, all `size` 3 or 4.
  - each door is adjacent (4-neighbour) to its footprint, on the +x or +y side, and not blocked.
  - `findPath(GRID, SPAWN, door)` is non-null for every building.
  - each `ProjectId` maps to exactly one building; exactly one `home`.
  - no blocking decor on `path`/`plaza` tiles, doors or `SPAWN`; `isBlocked` true for water, footprints, trees, out of bounds.
- [ ] **Step 2–4:** FAIL → implement → PASS. **Step 5:** Commit `feat: town map layout`.

### Task 5: Pixel sprites, buildings, depth ordering

**Files:** Create `src/engine/pixels.ts`, `src/world/sprites.ts`, `src/world/buildings.ts`, `src/world/depth.ts`, `tests/pixels.test.ts`, `tests/depth.test.ts`

**Interfaces — Produces:**
- `PALETTE: Record<string, string>` (single-char keys, `.` = transparent, ≤ 32 colours)
- `parseSprite(rows: string[], palette?: Record<string,string>): { w: number; h: number; px: (string | null)[] }` — throws on ragged rows or unknown char
- `makeSprite(rows: string[]): HTMLCanvasElement` (cached by rows identity), `flipRows(rows: string[]): string[]`
- `CHAR_FRONT: string[][]`, `CHAR_BACK: string[][]` (4 frames each, 12×22, frame 0 = idle); decor sprites `TREE`, `LAMP`, `FLOWERS`, `BENCH`
- `BUILDING_HEIGHT: Record<BuildingKind, number>` = home 28, showroom 30, control 34, tower 64, office 40, library 36, court 34
- `drawBuilding(ctx: CanvasRenderingContext2D, b: Building, ox: number, oy: number, highlighted: boolean): void` — extruded iso box (top/left/right shades of the kind's colour) + kind details: showroom glass front + EV car on plaza side, control screens with chart lines, tower antenna + blinking light, office paper stacks, library "?" sign, court columns + pediment, home mailbox + chimney. Highlight = 1-px light outline.
- `buildingHit(b: Building, sx: number, sy: number): boolean` — true if for some `dz` in `[0, BUILDING_HEIGHT]` step 2, `pickTile(sx, sy + dz)` is inside the footprint.
- `depthKey(o: { x: number; y: number; size?: number }): number` and `compareDepth(a, b): number`

Depth algorithm (square buildings make this exact): building key = `x + y + size − 1`; single-tile object key = `x + y` (for a walking character use the max of its from/to tiles); sort ascending; on equal keys draw the building first.

- [ ] **Step 1: Failing tests:**
  - `parseSprite` ragged rows throws; unknown char throws; `.` → null; every sprite in `sprites.ts` parses with uniform width.
  - depth for building (9,9,4) vs character tiles: (8,11) before, (13,10) after, (8,13) after (tie), (13,8) after (tie), (12,8) before, (11,13) after.
  - `buildingHit` for VRIC: point at its roof top (`tileToScreen` of footprint centre − 60 px) → true; a grass point two tiles away → false.
- [ ] **Step 2–4:** FAIL → implement → PASS (drawing code is verified visually in Task 10). **Step 5:** Commit `feat: pixel sprites, buildings and depth sorting`.

### Task 6: Character movement

**Files:** Create `src/world/character.ts`, `tests/character.test.ts`

**Interfaces — Consumes:** `Pt`. **Produces:**
- `type Facing = 'se' | 'sw' | 'ne' | 'nw'` (+x → se, +y → sw, −x → nw, −y → ne)
- `class Character { tile: Pt; pos: Pt; facing: Facing; constructor(start: Pt); anchor(): Pt; setPath(path: Pt[]): void; teleport(p: Pt): void; update(dtMs: number): 'idle' | 'moving' | 'arrived'; frame(): number; isMoving(): boolean; depthTiles(): Pt[] }`
- Speed 4 tiles/s (250 ms per tile). `anchor()` = tile being entered while mid-step, else `tile`. `setPath` keeps the current step and replaces the rest. `frame()` = idle 0, otherwise `floor(stepsTravelled·2) % 4`. `update` returns `'arrived'` exactly once on the frame the last step completes.

- [ ] **Step 1: Failing tests:**
  - path of 3 tiles: after 749 ms `isMoving()` true; at 750 ms returns `'arrived'`, next call `'idle'`; `tile` = last.
  - `retargets mid-step`: path east 2 tiles, update 125 ms (pos.x = 0.5), `setPath` to a path from `anchor()` going south; pos never jumps by > 0.5 tile between 16 ms updates; ends on new goal.
  - facing follows direction; `teleport` sets tile and pos, clears path.
- [ ] **Step 2–4:** FAIL → implement → PASS. **Step 5:** Commit `feat: character movement`.

### Task 7: Scale and renderer

**Files:** Create `src/render/scale.ts`, `src/render/renderer.ts`, `tests/scale.test.ts`

**Interfaces — Consumes:** map, buildings, sprites, depth, Character. **Produces:**
- `computeScale(cssW: number, cssH: number, dpr: number, world: { w: number; h: number }): number` — `base = cssW < 700 ? 1 : 2`; `fit = floor(min(cssW / world.w, cssH / world.h))`; `css = max(base, fit)`; return `max(1, round(css · dpr))`.
- `WORLD_BOUNDS = { minX: −352, minY: −96, w: 736, h: 472 }` (map diamond plus tallest building and label room; recompute in code from constants).
- `class Renderer { constructor(canvas: HTMLCanvasElement); resize(cssW: number, cssH: number, dpr: number): void; scale: number; camera: Pt (world px at viewport centre); fitsWorld(): boolean; worldToCss(sx: number, sy: number): Pt; cssToWorld(cx: number, cy: number): Pt; panBy(dxCss: number, dyCss: number): void; follow(target: Pt, dtMs: number, instant: boolean): boolean /* true while easing */; draw(scene: Scene): void }`
- `type Scene = { character: Character; hover: string | null; timeMs: number }`
- Camera: if the world fits, centre it; else ease toward the character (clamped to bounds); manual pan suspends follow until the character next moves.
- Draw: fill sea colour; tiles back-to-front; collect buildings + decor + character, sort with `compareDepth`, draw; buffer drawn to the visible canvas with `imageSmoothingEnabled = false` at the integer scale.

- [ ] **Step 1: Failing tests** `tests/scale.test.ts` (world 736×472): `(1440, 900, 1)` → 2; `phone portrait scale` `(390, 844, 3)` → 3; `(2560, 1440, 1)` → 3; `(1366, 768, 1.25)` → 3; `(320, 568, 2)` → 2.
- [ ] **Step 2–4:** FAIL → implement → PASS. **Step 5:** Commit `feat: integer-scale renderer and camera`.

### Task 8: Picking and input

**Files:** Create `src/world/picking.ts`, `src/input/input.ts`, `tests/picking.test.ts`

**Interfaces — Produces:**
- `type Target = { kind: 'building'; building: Building } | { kind: 'tile'; tile: Pt }`
- `pickTarget(sx: number, sy: number, from: Pt): Target | null` — buildings tested front-to-back with `buildingHit`; else the tile under the point (null if outside the map); blocked tile → `nearestWalkable`.
- `attachInput(canvas: HTMLCanvasElement, h: { toWorld(cx: number, cy: number): Pt; onTarget(t: Target): void; onHover(id: string | null): void; onPan(dx: number, dy: number): void; onStep(dx: number, dy: number): void; onEscape(): void }): () => void` — drag threshold 6 CSS px; arrows/WASD step only when focus is not in a text field or panel.

- [ ] **Step 1: Failing tests:** point on VRIC roof → building vric; point at centre of plaza tile (12, 13) → that tile; `blocked tile resolves` (a tree tile from `DECOR`) → tile that is walkable and adjacent-ish (Manhattan ≤ 2); point far outside → null.
- [ ] **Step 2–4:** FAIL → implement → PASS. **Step 5:** Commit `feat: picking and input`.

### Task 9: UI overlay

**Files:** Create `src/ui/route.ts`, `src/ui/diagram.ts`, `src/ui/panel.ts`, `src/ui/labels.ts`, `src/ui/list.ts`, `src/ui/hud.ts`, `tests/route.test.ts`, `tests/ui.test.ts` (happy-dom)

**Interfaces — Produces:**
- `type Route = { kind: 'project'; id: ProjectId; tab: TabId } | { kind: 'home' }`
- `parseHash(hash: string): Route | null`; `toHash(r: Route): string` (`#project/<id>[/<tab>]`, `#home`)
- `renderDiagram(a: Project['architecture']): HTMLElement` — `.diagram > .row > .node` with `.arrow` between rows, notes as `<ul class="notes">`
- `class Panel { constructor(root: HTMLElement, h: { onClose(): void; onNext(id: ProjectId): void; onTab(id: ProjectId, tab: TabId): void }); openProject(p: Project, tab: TabId, opener?: HTMLElement): void; openProfile(profile: Profile, opener?: HTMLElement): void; close(): void; isOpen(): boolean }` — role="dialog", aria-labelledby, tablist with arrow-key switching, Esc closes, focus moves to the panel heading on open and back to `opener` on close.
- `class Labels { constructor(root: HTMLElement, buildings: Building[], onActivate(b: Building, el: HTMLElement): void); position(toCss: (b: Building) => Pt): void; setHover(id: string | null): void }` — one `<button>` per building.
- `class ProjectList { constructor(root: HTMLElement, projects: Project[], onOpen(id: ProjectId, el: HTMLElement): void); show(): void; hide(): void }`
- `mountHud(root: HTMLElement, profile: Profile, h: { onList(): void; onHome(): void }): void`

- [ ] **Step 1: Failing tests:**
  - route: `#project/vivi` → overview; `#project/vric/architecture` → tab; `rejects unknown ids` `#project/nope`, `#project/vivi/zzz`, `#foo` → null; `#home` → home; round trip via `toHash`.
  - diagram: rows n → n `.row`, n − 1 `.arrow`; node detail rendered.
  - panel: opens with overview; clicking Architecture tab shows the diagram and calls `onTab`; project with no links shows `codeNote`; `Esc closes and restores focus` to the opener button; `open replaces content` (second `openProject` shows new title, one dialog in DOM).
- [ ] **Step 2–4:** FAIL → implement → PASS. **Step 5:** Commit `feat: panel, diagram, labels, list and hud`.

### Task 10: Wiring, styles, verification

**Files:** Modify `src/main.ts`, `index.html`; Create `src/styles.css`, `public/Huynh-Thi-Hai-Chau-CV.pdf` (copy of `C:\Users\YOGA\Downloads\CV_HaiChau_final (1).pdf`)

**Interfaces — Consumes:** everything above.

- [ ] **Step 1:** `main.ts`: get 2D context (fallback → `ProjectList.show()` with a notice); `?view=list` → list on load; `Renderer.resize` on resize/orientationchange; RAF loop runs only while `character.isMoving() || camera easing || pending redraw`; `onTarget` → `findPath(GRID, character.anchor(), door or tile)` → `setPath` (reduced motion → `teleport`) and remember pending building; on `'arrived'` at pending building → open its panel and set hash; `hashchange` + initial hash → teleport to door and open panel; hint bubble above character until first interaction; labels repositioned each drawn frame.
- [ ] **Step 2:** `styles.css`: tokens (ink #1d1b2e, paper #fff8e7, accent per building), pixel borders (3px solid ink, 4px 4px 0 shadow), HUD, label buttons, panel (desktop right 440px; ≤700px bottom sheet 85vh), diagram, list grid, focus-visible outlines, reduced-motion.
- [ ] **Step 3:** `npm test` → all PASS; `npm run build` → no type errors, report gzip JS+CSS < 200 KB.
- [ ] **Step 4:** `npm run preview`, then headless Edge screenshots: 1440×900 `/`, `/#project/vivi`, `/#project/vivi/architecture`, `/?view=list`; 390×844 `/` and `/#project/vric/code`. Read each PNG; fix anything unreadable, overlapping or clipped.
- [ ] **Step 5:** Commit `feat: wire game loop, styles and CV`.

### Task 11: Deploy setup (no push)

**Files:** Create `.github/workflows/deploy.yml`, `README.md`

- [ ] **Step 1:** Workflow: on push to `main` → `npm ci`, `npm test`, `npm run build`, `actions/upload-pages-artifact` (dist), `actions/deploy-pages`.
- [ ] **Step 2:** README: what it is, `npm install / dev / test / build`, where content lives (`src/content/*.ts`), how to deploy.
- [ ] **Step 3:** Commit `chore: GitHub Pages workflow and README`. Ask the user before creating the GitHub repo or pushing.
