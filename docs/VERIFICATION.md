# Verification

Date: **2026-11-25**. Environment: Linux cloud container, Node 22.23.5, npm 10.9.9, Chromium from Playwright 1.63.0.

## Commands and results

All run from the repository root after `npm ci`, in this order, with exit code 0.

| Command | Result |
| --- | --- |
| `npm run lint` | No ESLint errors or warnings |
| `npm run typecheck` (`next typegen && tsc --noEmit`) | No type errors |
| `npm test` (Vitest) | 3 files, 120 tests passed |
| `npm run build` (`next build`) | Succeeded, 26 static pages generated |
| `npm run test:e2e` (Playwright against `next start`) | 46 tests passed (23 specs × phone 360×780 and desktop 1280×900) |

### What the browser tests cover

- Lesson 1 end to end: wrong answer gets gentle feedback, hint, completion, badge, resume after reload, replay.
- Keyboard-only sorting and card-part identification (lesson 2).
- All ten lessons load from the Learn page.
- Practice: blocked action is explained, goal completes, the rival promotes after a Knock Out, a blocked evolution is explained, the final walkthrough can be won.
- Separate Parent and Junior progress, Learn Together records only chosen people, targeted reset.
- Corrupted storage and unavailable storage do not crash the app.
- Tabletop helper: first player, reminders, turn change, Prize counters, undo, coin, reset.
- Glossary search, empty state and clear. Every route loads directly.
- axe-core (WCAG 2.0/2.1 A and AA tags) on 8 pages with no violations; dark mode on 3 pages; reduced motion stops animations.

## Manual and visual checks

- Screenshots checked at phone 360 and 390, tablet 820×1180, and desktop 1280×900, in light and dark mode. No horizontal scrolling on the pages checked (`scrollWidth` equals the viewport width).
- Print preview of the Tabletop page shows the turn reference and hides navigation.
- Reduced motion: honored for the device setting and for the app setting.

## Rule review status

See `docs/RULE-REVIEW.md`: 38 rules, 36 verified against the July 2026 web rulebook and 2 partially verified (inferred). Review by a person who knows the game is still recommended.

## Fixes made during verification

- Two accessible names did not include their visible text (header progress link, board cards). Fixed by moving the extra words into screen-reader-only text.
- Test selectors were tightened (lesson list, a re-selected card, a duplicate heading name).

## Unresolved issues and limitations

- **Unknown lesson or practice URLs may return HTTP 200, not 404.** With Next.js Cache Components the prerendered shell can stream first. The page still shows "We couldn't find that page" and Next.js marks it `noindex` (Next.js docs, loading.js "Status codes"). The test accepts 200 or 404.
- `.npmrc` sets `legacy-peer-deps=true` to avoid an npm 10 install bug with the Vitest peer set. `npm ci` works with it. npm prints one harmless peer warning for `picomatch`.
- shadcn/ui components were written by hand in the shadcn style because the shadcn registry was unreachable from the build environment.
- Real screen readers (VoiceOver, TalkBack, NVDA) and real touch devices were not tested. Read-aloud uses the browser's speech engine and was not listened to.
- The GitHub Actions workflow (`.github/workflows/ci.yml`) has not run yet because nothing has been pushed.
