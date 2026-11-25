# Technical specification

## Stack and structure

Respect a working existing project. For an empty repository use compatible stable Next.js App Router, React, TypeScript strict mode, Tailwind CSS, npm, and a committed lockfile. Verify current framework and Vercel documentation during implementation. Use Node supported by both the chosen Next.js release and Vercel, pinned in project configuration. Avoid experimental APIs.

Suggested structure:

```text
src/app/                  routes, layouts, loading/error/not-found boundaries
src/components/           shared UI, cards, boards, lesson controls
src/content/              typed lessons, glossary, scenarios, references
src/lib/game/             pure validation and scenario transitions
src/lib/progress/         versioned local storage and migrations
src/lib/narration/        optional speech synthesis adapter
src/styles/               design tokens and print styles
tests/                    unit, component, and browser tests
public/                   original local assets
docs/                     specs, sources, asset provenance, verification
```

Prefer server-rendered static content and small client boundaries for interactions. No backend or API keys are needed. Avoid service workers in v1. Ensure direct navigation and refresh work on every route in a Vercel production build.

## Shared contracts

Define these contracts before parallel implementation; refine types without losing semantics:

```ts
type ProfileId = 'parent' | 'junior';
type ReadingMode = 'junior' | 'parent' | 'together';
type RuleRef = { sourceId: string; section: string; verifiedOn: string };
type Check = {
  id: string;
  kind: 'choose' | 'sort' | 'identify' | 'sequence' | 'board-action';
  prompt: string;
  hint: string;
  // Use a discriminated union for each kind's typed inputs,
  // expected answer/action and feedback. No untyped execution strings.
};
type Lesson = {
  id: string; slug: string; order: number; title: string;
  goal: string; estimatedMinutes: number;
  juniorSteps: TeachingStep[]; parentNotes: TeachingNote[];
  checks: LessonCheck[]; recap: string[]; ruleRefs: RuleRef[];
};
type LessonProgress = {
  lessonId: string; checkpointId?: string;
  completedCheckIds: string[]; completedAt?: string;
};
type ProgressStore = {
  schemaVersion: number;
  selectedProfile: ProfileId;
  sessionParticipants: ProfileId[];
  readingMode: ReadingMode;
  profiles: Record<ProfileId, { lessons: Record<string, LessonProgress> }>;
};
```

`TeachingStep`, `TeachingNote`, and `LessonCheck` are concrete discriminated unions to define during implementation; the example above is a contract outline, not compilable production code. Narration reads the displayed instruction, never answer keys. Stable IDs persist across copy edits. Keep preferences and resumable scenario state versioned alongside progress, in separately typed records if useful.

## Scenario engine

Implement an authored educational state machine, not a universal TCG engine. Represent card instances separately from definitions. Use unique instance IDs, explicit zones, damage, attached cards, stage/evolution eligibility, acting player, phase, per-turn usage flags, pending choices, scenario ID, and completion state. Track each player's turn count rather than using one global first-turn Boolean.

Use pure functions such as `getLegalActions(state)`, `validateAction(state, action)`, `applyAction(state, action)`, and `getScenarioOutcome(state)`. Illegal actions return a stable reason code and educational message without mutating state. UI, hints, narration, and scripted opponent all consume this same logic.

Inject a seeded RNG for any scenario randomness and a separate coin-flip utility for the tabletop helper. Never call randomness during render. Store enough state to resume exactly or explicitly offer restart if a stored version is incompatible. Avoid auto-advancing timers. Keep an event log useful for explanations and debugging, with no personal data.

Supported cards and actions are an explicit allowlist. Each scenario declares supported mechanics, omitted mechanics, starting conditions, valid solution path, and source references. Unsupported mechanics never silently resolve as no-ops. Do not parse arbitrary card text or execute strings from content.

## Storage and resilience

Read browser storage only in client-safe code after hydration. Catch unavailable storage, quota errors, and malformed JSON. Validate and migrate saved data; fall back to an in-memory session and show a calm “Progress will not be saved in this browser” message. Unknown versions must not crash the app. Preserve unrelated keys; reset only the selected profile and clear that profile's relevant checkpoints. Prevent stale writes when switching profiles.

No personally identifying fields or secrets in storage. Optional speech must cancel on navigation, new utterance, and explicit stop. Handle empty voice lists, delayed voices, unsupported APIs, and browser failures without blocking learning. Honor user interaction requirements for audio.

## Meaningful verification

Use Vitest or an existing equivalent for pure rules and persistence. Use React Testing Library for significant interactions and Playwright for end-to-end flows. Test behavior, not snapshots of implementation details.

Required coverage:

- Every scenario has a legal path from initial state to completion and at least one explained illegal action.
- Exercise the sourced restrictions and outcomes listed in RULES-AND-SOURCES, with regression cases for first-turn tracking, per-turn flags, Energy cost matching, and damage conservation where supported.
- Profile switching, Learn Together participation, refresh, corrupted storage, unavailable storage, and targeted reset.
- Complete a lesson with a mistake and hint; resume and replay it.
- Complete one practice scenario and the combined walkthrough through browser controls.
- Tabletop turn change, counters, undo, coin flip and reset; glossary search and empty state.
- Keyboard focus through dialogs and lesson changes; accessible names for card actions and icons.
- Check 360px phone, tablet, and desktop screenshots, reduced motion, and print preview.

Use automated accessibility checks on representative pages and manually inspect contrast, reading order, touch targets, and screen-reader feedback. Do not claim formal compliance from automation alone.

## Build and delivery

Expose scripts for dev, lint, typecheck, test, test:e2e, and build using the chosen framework's supported tooling. CI installs from lockfile, then runs lint, typecheck, unit tests, production build, and browser smoke tests against a running production server. Include Playwright browser installation in CI as needed. Do not add an obsolete framework lint command.

Release engineer writes `docs/VERIFICATION.md` with commands, observed outcomes, date, rule review status, tested viewports, and unresolved issues. Add asset provenance and a README with install, local development, tests, and deployment steps. No environment variables should be required for v1; if implementation changes that, document each purpose without embedding secrets.

## Vercel handoff

Document: import GitHub repository `patientboy/pokemon`; select the actual app root; verify Next.js framework detection, matching Node version, default build/output settings, and package-manager lockfile; create a preview; test deep links and refresh, local persistence, mobile layout, and lesson/practice completion; then publish when authorized. Existing repositories may have another production branch; inspect rather than assume `main`.

Do not add `vercel.json` unless an actual configuration requirement exists. Do not use filesystem writes or long-lived in-memory server state for user progress. Make no claims about a live URL, GitHub push, CI pass, or deployment without observing it.
