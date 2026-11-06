# Chau's AI Town

Interactive portfolio of **Huynh Thi Hai Chau**, AI Application Engineer. Visitors walk a pixel character around an isometric town; each building opens a project with an Overview, an Architecture diagram and Code links. A plain **Project list** view shows the same content without the game.

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # unit tests (Vitest)
npm run build    # type-check + production build into dist/
```

## Edit content

All text lives in two files; no game code needs to change:

- `src/content/projects.ts`: the six projects (summary, highlights, stack, architecture rows, links)
- `src/content/profile.ts`: About panel, skills, contacts, CV file name

The content tests (`tests/content.test.ts`) fail on leftover placeholders or broken link formats.

Deep links: `#project/<id>` or `#project/<id>/<overview|architecture|code>`, `#home`, and `?view=list` for the list view.

## Deploy

Pushing to `main` runs `.github/workflows/deploy.yml`, which tests, builds and publishes `dist/` to GitHub Pages. Enable it once under **Settings → Pages → Source: GitHub Actions**. The build uses relative paths, so it works both as `username.github.io` and as a project page.

## How it is built

Vite + TypeScript with no game engine. All pixel art is drawn in code onto a low-resolution canvas and scaled by whole device pixels. Pathfinding is A* on a 22×22 tile grid. Building labels, panels and the list are plain HTML on top of the canvas, so they stay readable and keyboard accessible.
