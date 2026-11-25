# Project: Pokémon Together

Build a welcoming Pokémon Trading Card Game learning app for a beginner parent and a six-year-old child. Repository: `patientboy/pokemon`. Deploy target: Vercel. Working title: Pokémon Together.

## Read first

Read `docs/PRODUCT-SPEC.md`, `docs/TECHNICAL-SPEC.md`, and `docs/RULES-AND-SOURCES.md`. Inspect the existing repository, package manager, scripts, and instructions before changing anything. Preserve useful existing work. If an established stack exists, adapt these defaults to it and document the decision.

## Priorities

1. Accurate tabletop Pokémon TCG teaching.
2. A child can understand the next action, with a parent nearby.
3. Working lessons and guided practice, not placeholder screens.
4. Clear Pokémon-inspired yellow, blue, red, and white visual design.
5. Reliable mobile/tablet use and straightforward Vercel hosting.

## Non-negotiable behavior

- Teach tabletop Pokémon TCG, not Pokémon TCG Pocket or the video games.
- Explain rules using original concise copy. Link official resources; do not reproduce rulebooks or videos.
- Distinguish reduced practice scenarios from regular games at every entry and recap.
- Never invent real card statistics, attacks, or rulings. Mark invented examples as teaching cards; use a distinct layout.
- Keep all teaching content and practice logic local. No paid AI APIs, runtime chatbot, authentication, database, ads, purchases, or public social features in v1.
- Use generic Parent and Junior profiles; no need for real names, ages, photos, email addresses, or other personal data.
- Praise learning and effort. No timers, streak penalties, leaderboards, or shame after mistakes.
- Every drag interaction needs tap/click and keyboard alternatives.
- Core learning must work without audio. Optional narration must have visible text and a graceful unavailable state.
- Use semantic HTML, visible focus, adequate contrast, reduced-motion support, and large touch targets.
- Do not assume official art is licensed. Ship attractive original shapes and diagrams; maintain an asset provenance list for any third-party assets.

## Agent workflow

The main session owns integration and the final result. Use `.claude/agents/` specialists where available:

1. `product-lead`: inspect repository and produce a short milestone plan.
2. `tcg-educator`: verify sources, define lessons, identify unsupported rules.
3. `ux-designer`: define tokens, page structure, card diagrams, and child-friendly interactions.
4. `app-engineer`: implement complete vertical slices and integrate reviewed content.
5. `qa-reviewer`: test rules, learning flows, accessibility, and persistence; report reproducible findings.
6. `release-engineer`: validate production build, CI, and Vercel readiness.

Agents share data contracts before implementation. Separate file ownership for simultaneous edits. Return findings and evidence to the main session; the main session resolves disagreements. Specialists must not recursively delegate.

## Work through completion

Implement the full v1 spec. Make reasonable reversible decisions without asking for routine approval. Only ask when a missing credential, conflicting requirement, or consequential action truly blocks progress. Do not overwrite unrelated changes or expose secrets. Do not push, change repository settings, or publish production without user authorization.

## Done means

- All v1 routes work and all ten lessons contain interactive checks.
- Guided practice, separate progress profiles, tabletop helper, glossary, and settings work.
- Rule references and scenario limitations are visible and documented.
- Relevant automated checks and production build pass; record exact commands and results.
- Check phone, tablet, desktop, keyboard operation, and reduced motion.
- Provide an honest final handoff: completed features, verification, remaining limitations, and exact Vercel setup steps.
