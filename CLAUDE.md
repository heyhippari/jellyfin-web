# jellyfin-web (heyhippari fork)

This file is fork-only. It lives on the orphan branch `claude-config`, checked out as a worktree at `.claude-config/`. The repo-root `CLAUDE.md` is a symlink to it, and both are listed in `.git/info/exclude`. Never commit `CLAUDE.md` on any other branch or include it in a PR. To update it, edit it, then commit and push from `.claude-config/`.

Read `CONTRIBUTING.md` before opening a PR. The rules below add to it.

## Remotes and branches

- `origin` is the fork (heyhippari/jellyfin-web); `upstream` is jellyfin/jellyfin-web.
- Cut PR branches from `upstream/master` and target `upstream/master`.

## Commands

- Type check: `npm run build:check`
- Lint: `npm run lint`; styles: `npm run stylelint`
- Tests: `npm test` (Vitest, single run)
- Dev server: `npm start`

Run the type check, lint and the relevant tests before calling a change done.

## Commits

- One-line message, no body, no Conventional Commits prefix (`fix:`, `feat:`).
- No `Co-Authored-By` or other attribution trailer.

## Code conventions

- Write every new file, tests included, as TypeScript (`.ts`/`.tsx`), even next to `.js` files. Edit existing `.js` files in place; don't convert them unless asked.
- Import project files through the `@/` alias (maps to `src/`), e.g. `import Page from '@/components/Page'`.
  - New files: always `@/`.
  - Existing files you change substantially: convert their relative project imports to `@/` in the same change.
  - Small edits to existing files: leave their imports alone.
- The modern layout (`src/apps/modern`) targets desktop and mobile only; TVs use the legacy layout. In modern-layout work, skip `layoutManager.tv`, D-pad focus and TV focus rings. Keyboard accessibility still applies.

## Build tooling

- Don't change webpack config (`webpack.*.js`). The project is moving to Vite (see `feat/vite-migration`), so webpack workarounds would be short-lived. Fix the problem in source, or check whether Vite avoids it and propose deferring.
- Embedding clients need the built `index.html` to load a classic (non-module) script named `main.*.bundle.js`. jellyfin-android intercepts that path and relies on `document.currentScript`; jellyfin-tizen finds `script[src^=main]`. Renaming it or making it a module breaks them silently. Check this before touching entry scripts or `index.html` script tags.

## Strings and translations

- Edit only `src/strings/en-us.json`. Every other locale is translated on Weblate (translate.jellyfin.org).
- Don't work around a broken translation in code (e.g. a locale missing a `{0}` placeholder). Write for the en-us string's shape and, at most, point out the broken string so it can be reported on Weblate.
- Choose en-us casing by where the string renders, not by its key prefix:
  - Title Case: page, section and settings headers; tab and navigation names; page titles; standalone on-screen buttons (most `Button*` keys). E.g. "Favorite Movies", "Skip Intro".
  - Sentence case: context-menu actions ("Add to favorites"), form labels, dropdown labels and options ("Ask to skip"), toasts ("Media queued."), value formats ("Duration: {0}").
  - Acronyms and brand names keep their own casing ("Dolby Vision", "ID"). A string shown in several places follows its most prominent one.

## Fixtures

- When a new source only confirms an existing fixture value (e.g. a user agent in `src/scripts/__fixtures__/userAgents.ts`), keep the original source and append the new one (`Sources: <original>; <new>`). Replace the source only when the value itself changes.

## Local test server

- A throwaway Jellyfin server runs via docker compose in `~/Projects/jellyfin-dev-server/` (http://localhost:8096). Start it with `docker compose up -d`. `docker compose down -v` wipes the library and users.
- Read credentials from `~/Projects/jellyfin-dev-server/.env.dev` when needed. Never copy them into commits, files or chat.
