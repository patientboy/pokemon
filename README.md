# Pokémon Together

A friendly app for a parent and a young child to learn the **tabletop Pokémon Trading Card Game** together. Unofficial fan learning project; not made or endorsed by The Pokémon Company.

- Ten short interactive lessons with Junior and Parent explanations and optional read-aloud.
- Guided practice boards with clearly labeled teaching cards and reduced scenarios.
- Separate local progress for Parent and Junior, plus Learn Together.
- A glossary, a helper for playing with real cards, and settings (theme, motion, read-aloud, resets).

No accounts, servers, analytics, ads, purchases or chatbots. Progress stays in the browser's local storage.

## Requirements

- Node.js 22 (see `.nvmrc`)
- npm 10 or newer

## Install and run

```bash
npm ci
npm run dev        # http://localhost:3000
```

`.npmrc` sets `legacy-peer-deps=true`. npm 10 otherwise fails to install the Vitest test tools with an internal error. It does not change what ships to users.

## Checks

```bash
npm run lint
npm run typecheck   # next typegen && tsc --noEmit
npm test            # unit tests (Vitest)
npm run build
npm run test:e2e    # browser tests (Playwright) against the production build; run after npm run build
```

The first time on a new machine, install the browser for Playwright: `npx playwright install chromium`.

CI runs the same steps in `.github/workflows/ci.yml`.

## Deploy on Vercel

1. In Vercel, choose **Add New → Project** and import the `patientboy/pokemon` GitHub repository.
2. Framework preset: **Next.js**. Root directory: the repository root.
3. Keep the default install (`npm install`, which reads `.npmrc`) and build (`next build`) commands.
4. Make sure the Node.js version is **22.x**. `package.json` declares it in `engines`; you can also set it in the project settings.
5. No environment variables are needed.
6. Deploy, open the preview URL, and try a lesson on a phone before sharing it.

## Project docs

- `CLAUDE.md` and `docs/PRODUCT-SPEC.md`, `docs/TECHNICAL-SPEC.md`, `docs/RULES-AND-SOURCES.md`: the original brief.
- `docs/RULE-REVIEW.md`: every rule taught, with its official source page and status.
- `docs/VERIFICATION.md`: commands run and results.
- `docs/ASSET-PROVENANCE.md`: where every visual comes from.

## Where things live

- `src/content/`: lessons, teaching cards, practice scenarios, glossary, rule registry and sources.
- `src/lib/game/`: the small practice rules engine (not a full simulator).
- `src/lib/progress/`: versioned local progress storage.
- `src/components/`: UI, with shadcn-style components in `src/components/ui/`.
