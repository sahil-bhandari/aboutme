# Project Guide (`aboutme`)

Portfolio & interactive resume (`resume@0.3.0`) deployed via GitHub Pages.

## Stack
- React `19.3.1`, TypeScript `7.0.2`, Vite `8.4.1`, Vitest `4.1.12`
- Formatting & lint: Prettier `3.10.3`, `oxlint` `1.99.0` (do **not** install `typescript-eslint` on TS 7)

## Map
- `src/data/profile.ts` — single source of truth for profile text, pillars, and links
- `src/components/{background,hero,navbar,resumeviewer,toast,icons}/` — UI components + colocated `*.test.tsx`
- `src/hooks/useTheme.ts` — dark/light theme persistence + `meta[name="theme-color"]`
- `public/` — `manifest.json`, `og-image.png`, `robots.txt`, `sitemap.xml`
- `.github/workflows/{ci,deploy}.yml` — PR CI and GitHub Pages deploy

## Commands (Windows PowerShell 5.1 — use `;`, not `&&`)
- `npm run format:check` / `npm run format`
- `npm run lint` (`oxlint src`)
- `npm test` (`vitest run`)
- `npm run build` (`tsc --noEmit && vite build`)

## Rules
- Never use PDF resume data from this repo as official identity.
- Never run `git push` — commit only when asked; user pushes manually.
- Search before reading; read only needed line ranges (`<=150` lines).
- Preserve `@media (prefers-reduced-motion: reduce)` handling when editing animations or transitions.
- When editing `ci.yml` or `deploy.yml`, keep Linux optional native binding guards in sync (`@rolldown/binding-linux-x64-gnu`, `lightningcss-linux-x64-gnu`, `@oxlint/binding-linux-x64-gnu`).
