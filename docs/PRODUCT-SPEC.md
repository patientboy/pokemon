# Product specification

## Goal and success

A parent and six-year-old can learn together, then sit down with physical Pokémon cards and understand setup and a basic turn. The experience should feel like a friendly game coach. The parent is also a beginner; never require them to already know a rule.

Success: both learners can identify card types and board zones, explain a turn, choose a legal basic action, and use the tabletop checklist. Measure this with interactive checks and a final review, not time spent.

## Experience

- Junior mode: short sentences, one instruction at a time, large diagrams, concrete examples, optional read-aloud. Aim for one or two sentences per instruction and explain unfamiliar words immediately.
- Parent mode: the same learning path with expandable explanations, exceptions, and questions to ask together.
- Learn Together: show Junior wording with optional Parent notes; record completion only for profiles explicitly selected at session start. Never silently mark both profiles complete.
- Keep reading mode separate from the selected progress profile. Switching copy detail must not change whose progress is saved.
- Lessons take roughly 3–5 minutes, may be paused at any point, and can be replayed. No hard timing requirement.
- Each lesson follows: show an example, let the learner try, explain the result, recap.
- Mistake feedback: “This needs one more Energy. Count the symbols together.” Offer a hint and another attempt. No lost lives.
- Celebrate completed concepts with small local badges. Allow replay without repeatedly awarding duplicates.

## Routes and v1 features

### `/`: home

Use a bold yellow hero with navy text, red accent, blue navigation, playful card silhouettes, and generous whitespace. Primary action: Start learning or Continue learning. Secondary actions: Practice together and Play with real cards. Show selected profile, an editable learning-mode setting, and simple progress such as 3 of 10 lessons.

### `/learn` and `/learn/[slug]`: learning path

All lessons are accessible; recommend the next lesson without locking content. Each has a goal, original teaching copy, an interactive example, at least two checks, hint text, feedback for each answer, and recap. One check per lesson must involve a board/card action or visual identification, rather than only prose multiple choice. A supported hint-assisted correct answer counts as completion. Let the learner exit and resume.

| # | Lesson | Interaction and evidence of understanding |
|---|---|---|
| 1 | Meet your cards | Sort Pokémon, Energy, and Trainer examples. Explain their different jobs. |
| 2 | Explore a Pokémon card | Tap labeled areas to find HP, stage, attack cost, damage, and retreat cost. |
| 3 | Build your play area | Place labeled pieces in Active, Bench, deck, hand, Prize, and discard zones. |
| 4 | Get ready to play | Walk through a regular-game setup checklist; identify a hand needing a mulligan. |
| 5 | Take your turn | Arrange draw, available actions, and attack/end; distinguish the opening player's restrictions. |
| 6 | Power up an attack | Match Energy to cost symbols; reject a second normal attachment; inspect Energy after attacking. |
| 7 | Damage and Prize cards | Add damage counters, resolve a simple Knock Out, and identify whose Prize enters whose hand. |
| 8 | Evolve your team | Choose a matching evolution in an eligible turn and inspect what stays attached. |
| 9 | Trainers and retreat | Compare Trainer subtypes; choose a legal retreat and compare it with a switching effect. |
| 10 | Put it together | Complete a small guided sequence and identify all three normal win conditions. Introduce Weakness, Resistance, Abilities, and Special Conditions through brief parent notes and official references. |

Advanced concepts are an introduction, not a claim that all card interactions are simulated. Keep unimplemented mechanics out of selectable practice cards. Content review must reconcile this outline with current official rules.

### `/practice`: guided practice

Three replayable authored scenarios: attach and attack; Knock Out and take a Prize; evolve and retreat. Each has an initial board, legal transitions, hints, a scripted opposing side, a completion condition, and a restart button. Include one continuous guided sequence combining earlier skills for the final lesson.

Use a simplified visible teaching board, with card inspection and selected-card/action controls. Label it “Practice scenario — a small part of a regular game.” Explain any reduced card or Prize counts. Display a recap mapping practiced actions to real play. Scripted opposing actions must follow supported rules and explain what changed.

Provide explicit Next and Continue controls after explanations. No automatic action should hide learning text. A blocked action must explain why; all inputs go through rule validation. No arbitrary user-supplied cards or open-ended matches in v1.

### `/tabletop`: play with real cards

A companion, not an automatic referee. Include source-linked setup steps, turn checklist, opening-player reminder, manual turn switch, normal attachment/Supporter/retreat reminder toggles, coin flip, and two manually adjustable Prize counters initialized for regular play. Label counters as remaining Prizes, prevent negative values, offer Undo, and never declare a winner automatically from manual input. Clearly mark manual reminders as reminders; effects on real cards may change what is allowed.

Keep both players' counters and current-player label visible. Reset turn reminders on confirmed turn change. Coin results persist until the next explicit flip. Include a parent-confirmed session reset and a print-friendly turn reference. The helper must work without creating profiles.

### `/glossary`: quick help

Search at least 20 terms covering the curriculum. Provide Junior definition, expanded Parent note, relevant diagram/lesson link, and source reference. Use official names alongside accessible explanations. Include empty-search state and clear-search control.

### `/settings`: local preferences

Choose Parent or Junior progress, reading mode, sound/read-aloud, and reduced motion. Respect device reduced-motion preference; any app override must not force animation on a device requesting reduced motion. Show “Saved on this device and browser.” Offer per-profile progress reset with confirmation; do not erase the other profile. Handle private browsing and unavailable storage gracefully.

## Visual system

Use these starting tokens; verify text combinations in implementation:

| Token | Value | Usage |
|---|---|---|
| electric-yellow | `#FFCB05` | Hero, highlights, progress; navy text |
| trainer-blue | `#2457A7` | Primary buttons and navigation; white text |
| adventure-red | `#C62828` | Secondary accents; white text when used as a button |
| deep-navy | `#17264A` | Body text, headings, outlines |
| cloud-white | `#FFFFFF` | Card faces and surfaces |
| warm-background | `#FFF9E6` | Page background |
| leaf-green | `#256D3B` | Success text/icons with a text label |

Use rounded panels, thick tasteful outlines, friendly readable system fonts, subtle shadows, and labeled Energy symbols. Avoid dense dashboards and excessive bouncing. Do not reproduce the official Pokémon logo or trading-card back. Build original teaching illustrations using SVG/CSS and mark fictional card examples “Teaching card — not an official card.” Use Pokémon names only where helpful; any actual card example needs a verified printing identifier and data source.

Minimum touch target: 48×48 CSS pixels. Minimum main body copy: 18px in Junior mode. Support 360px phones, tablets in portrait and landscape, and desktop. Keep the current instruction and main action easy to find. On narrow screens use stacked player boards and card detail dialogs rather than shrinking every card to unreadability. No hover-only information or drag-only controls.

## Privacy and content boundaries

No accounts, ads, analytics, tracking SDKs, open chat, purchases, or user uploads. No network request is needed to complete lessons after the app has loaded. Narration is optional browser speech synthesis; do not promise it is offline or send content to a custom speech service. External learning links belong in a clearly labeled Parent resources area with a “leave this app” notice. Include an unobtrusive statement that this is an unofficial fan learning project and Pokémon belongs to its respective owners.

## Release acceptance

- All ten lessons have complete copy, at least two functional checks, explanations, and replay.
- Refresh preserves selected profiles, completed lessons, and resumable checkpoints when storage is available.
- Junior and Parent records remain separate; Learn Together respects explicit selection.
- All three practice scenarios and the final combined walkthrough are completable without a dead end.
- Tabletop controls, undo, reset, glossary search, and print view work.
- Keyboard and touch users can finish the same learning flows.
- No placeholder links, fake loading screens, inaccessible yellow-on-white text, unreviewed rule claims, or required external assets.

## Later, only if requested

Full matches, deck builder, arbitrary card database, online multiplayer, cloud sync, card scanning, competitive formats, multilingual narration, and installable/offline PWA behavior.
