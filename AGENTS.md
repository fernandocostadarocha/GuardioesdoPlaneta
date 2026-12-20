# AGENTS.md

## Repo layout
- The active app is `GameRuntime-0.2.1/` and it is the only git-tracked directory. Run npm commands from inside it. `GameBuild/` and `GameRuntime-0.2.0/` at the repo root are untracked older local copies/build folders; do not edit them.
- Three.js + TypeScript + Vite browser game with Portuguese (pt-BR) UI and docs.
- Entry flow: `index.html` loads `src/launcher.ts` (splash, downloads packs, hydrates save via IndexedDB/localStorage, then dynamically imports `./main` and calls `launch()`). Most gameplay is in the large `src/main.ts`.
- Pure logic lives in plain `.mjs` modules (`src/levels.mjs`, `src/progression.mjs`, `src/physics.mjs`, `src/cutscenes.mjs`) so `node --test` can import them directly; `.ts` modules are only typechecked and bundled.

## Commands (run in `GameRuntime-0.2.1/`)
- On Windows use `npm.cmd` (README convention). `iniciar-jogo.cmd` (`--test` / `--build`) is the OneDrive copy-to-local launcher.
- `npm.cmd run dev` — Vite on `127.0.0.1`; `predev` runs `scripts/build-pack.mjs`.
- `npm.cmd run build` — runs `tsc --noEmit && vite build` (`prebuild` builds packs). There is no separate lint or typecheck script.
- `npm.cmd test` — runs `node --test tests/*.test.mjs`. Single file: `node --test tests/levels.test.mjs`. Note `tests/pack.test.mjs` regenerates pack/soundtrack files under `public/` and `src/generated-pack/` and checks `content/films/*.mp4` hashes.
- `npm.cmd run site` — builds website + game into `build/pages` (game served at `/jogar/`); preview with `npm.cmd run site:preview`.
- Distribution targets: `npm.cmd run itch` → `release/guardioes-itch.zip`; `npm.cmd run portable` → `dist/guardioes-portatil.html`; `npm.cmd run desktop:browser` → Debian/macOS browser package; native builds need `npm.cmd run stage:native` + `npx.cmd cap sync android|ios`, desktop uses `npx electron-builder ...` (see `PACKAGING.md`).

## Build pipeline gotchas
- `scripts/build-pack.mjs` is the generated-assets pipeline (auto-run by `predev`/`prebuild` and by the pack test): it copies `content/films/*.mp4` and JSON to `public/expedition-pack/`, writes base64 fallbacks to `src/generated-pack/embedded.json`, and renders 16 WAVs into `public/soundtrack/` only when `content/soundtrack.json` or `scripts/render-soundtrack.mjs` changes (stamp check). All of these are gitignored; never hand-edit.
- At runtime `src/downloads.ts` fetches `manifest.json` and packs from `VITE_PACK_BASE_URL` (default `./expedition-pack/`) with Cache Storage and bundled `embedded.json` fallbacks. `stage:native` requires `VITE_PACK_BASE_URL` to be HTTPS.
- `vite.config.mjs` mounts `server/api.mjs` at `/api/*` (ElevenLabs speech `/api/speech`, VidoGrid `/api/video` and `/api/image`) from `.env` (`ELEVENLABS_API_KEY`, `ELEVENLABS_VOICE_ID`, `VIDOGRID_API_KEY`; only `.env.example` is tracked). These routes exist only in Vite dev/preview, not in static or packaged builds.
- Persistence is in `src/storage.ts` (localStorage mirrored to IndexedDB and Capacitor Preferences). Keep the synchronous `load()` and async `hydrateSave()` split in `src/simulation.ts` intact.
- Content counts are asserted by tests: 200 levels, 16 habitats/expansions/soundtrack tracks, 10 challenge modes. Keep `content/*.json` and `src/data.ts`/`src/levels.mjs` in sync.

## Conventions
- Version is duplicated: `src/version.ts` (`APP_VERSION`), `package.json`, `website/layout.mjs`, `CHANGELOG.md`; update all when bumping.
- No linter/formatter config exists; code is terse and dense, UI strings and docs are Portuguese.
- CI: `.github/workflows/pages.yml` runs `npm run site` on pushes to `main`; `.github/workflows/packages.yml` runs on `v*` tags or manual dispatch and builds desktop/Android/iOS/web artifacts. Node 24 is used in CI.
