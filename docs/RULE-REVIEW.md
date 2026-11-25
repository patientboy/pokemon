# Rule review

Reviewed on **2026-11-25** for Pokémon Together v1. The app teaches the tabletop Pokémon Trading Card Game. Every claim below is our own plain-language wording, not rulebook text.

## Sources

| Source | URL | Edition | Accessed | How it was read |
| --- | --- | --- | --- | --- |
| Pokémon TCG Learn to Play page | https://tcg.pokemon.com/en-us/learn/ | Web page | 2026-11-25 | Blocks automated fetching (bot protection). Read in a regular browser. Used to find the current official rulebook and quick start links. |
| Pokémon Trading Card Game Web Rulebook | https://d1i787aglh9bmb.cloudfront.net/assets/img/global/tcg-rulebook/ME05_Web_Rulebook_en.pdf | Mega Evolution series, cover reads "Last updated: July 2026", 44 pages | 2026-11-25 | Linked from the Learn to Play page. Direct download was blocked by the build environment's network proxy, so the PDF text was extracted inside a browser. Page numbers are the printed page numbers. **This is the source for every rule below.** |
| Pokémon TCG Quick Start Rules | https://tcg.pokemon.com/assets/img/learn-to-play/getting-started/quick-start-rules/en-us/quick_start_rulebook.pdf | Quick start PDF | 2026-11-25 | Linked from the Learn to Play page. Its text was **not** extracted or used; listed for parents only. |

## Limitations

- The official learning page could not be fetched by automated tools. It was read in a browser, and the rulebook it links was used instead, as `docs/RULES-AND-SOURCES.md` allows.
- Rules change between rulebook editions. Re-check this table against the newest rulebook before each release.
- Practice scenarios are reduced on purpose (fewer Prize cards, small decks, invented teaching cards). Each scenario lists what it leaves out, in the app and in `src/content/scenarios.ts`.
- Not modeled in practice: Special Conditions, Pokémon Checkup effects, Resistance, Abilities, Stadium and Tool effects, mulligans, Pokémon ex, and the both-players-win tiebreaker. They are taught as text only.
- Two claims are marked partially verified because they are inferred from several passages rather than stated in one place.

## Status key

- **Verified**: the claim matches the cited rulebook page.
- **Partially verified**: the claim follows from the cited pages but was not found as one explicit statement. A human should confirm it.

## Rules

| Rule ID | Claim | Source and page | Status | Exceptions | Linked tests |
| --- | --- | --- | --- | --- | --- |
| `deck-60` | Each player plays with their own 60-card deck. | Rulebook p. 7 (Deck), p. 8 (Setting Up to Play) | Verified | Card text can override. | Taught only (content test checks the reference resolves) |
| `four-copies` | A deck may hold at most 4 cards with the same name, except Basic Energy. | Rulebook p. 21 (Pokémon names) | Verified | The Learn to Play page notes this for Standard format play. | Taught only (content test checks the reference resolves) |
| `opening-hand-7` | Each player draws 7 cards to start. | Rulebook p. 7 (Hand), p. 8 step 3 | Verified | Card text can override. | Taught only (content test checks the reference resolves) |
| `prizes-6` | Each player sets aside the top 6 cards of their deck, face down, as Prize cards. | Rulebook p. 7 (Prize cards), p. 8 step 7 | Verified | Card text can override. | progress-tabletop.test.ts: starts with 6 remaining Prizes |
| `active-one` | Each player always has exactly one Active Pokémon. | Rulebook p. 7 (Active Spot) | Verified | Card text can override. | Taught only (content test checks the reference resolves) |
| `bench-5` | Each player may have up to 5 Pokémon on their Bench. | Rulebook p. 7 (Bench) | Verified | Card text can override. | Taught only (content test checks the reference resolves) |
| `setup-order` | Setup: flip a coin to choose who goes first, shuffle and draw 7, place a Basic Pokémon face down as Active, up to 5 more Basics on the Bench, set out 6 Prizes, then flip your Pokémon face up. | Rulebook p. 8 (Setting Up to Play) | Verified | Card text can override. | Taught only (content test checks the reference resolves) |
| `mulligan` | A hand with no Basic Pokémon is a mulligan: show it, shuffle it into your deck, and draw 7 again. | Rulebook p. 8; full timing on p. 18 | Verified | Card text can override. | Taught only (content test checks the reference resolves) |
| `mulligan-extra-draw` | Each time your opponent takes a mulligan, you may draw 1 extra card. | Rulebook p. 8; full timing on p. 18 | Verified | If both players have no Basic, both reveal and start over (p. 18). | Taught only (content test checks the reference resolves) |
| `turn-parts` | A turn is: draw a card, then do actions in any order, then attack (which ends your turn). | Rulebook p. 9 (Parts of a Turn) | Verified | Card text can override. | engine.test.ts: must draw before doing anything else |
| `draw-start` | Every turn starts by drawing a card. | Rulebook p. 10 | Verified | Card text can override. | engine.test.ts: must draw before doing anything else |
| `deck-out` | If you cannot draw at the start of your turn, you lose. | Rulebook p. 10; p. 21 | Verified | Being unable to draw because a card told you to draw does not make you lose (p. 21). | engine.test.ts: cannot draw at start of turn loses |
| `bench-basics` | You may put Basic Pokémon from your hand onto your Bench, as many as you like, up to 5 on the Bench. | Rulebook p. 10 | Verified | Card text can override. | Taught only (content test checks the reference resolves) |
| `evolve-rules` | You can evolve a Pokémon that was already in play when your turn began. Nobody evolves on their own first turn, and a Pokémon cannot evolve twice in one turn. | Rulebook p. 11 (Evolution notes) | Verified | A card's text can allow it. | engine.test.ts: Evolution (3 tests) |
| `evolve-keeps` | When a Pokémon evolves it keeps its attached cards and damage counters. Special Conditions and attack effects on it end. | Rulebook p. 11 | Verified | Card text can override. | engine.test.ts: keeps attached Energy and damage |
| `energy-once` | You may attach 1 Energy card from your hand to one of your Pokémon once per turn. | Rulebook p. 11 (step C) | Verified | Card effects can attach more. | engine.test.ts: one Energy attachment per turn |
| `trainer-types` | Trainer cards are Items, Supporters, Stadiums, and Pokémon Tools. | Rulebook p. 6; p. 12 | Verified | Card text can override. | Taught only (content test checks the reference resolves) |
| `supporter-once` | You may play only 1 Supporter card each turn. Items and Pokémon Tools have no such limit. | Rulebook p. 12 | Verified | Card text can override. | engine.test.ts: only one Supporter per turn |
| `first-player-no-supporter` | The player who goes first cannot play a Supporter on their first turn. | Rulebook p. 12 | Verified | Card text can override. | engine.test.ts: first player cannot play a Supporter on turn 1 |
| `stadium-rules` | A Stadium stays in play. Only one Stadium can be in play, and you may play only 1 Stadium each turn. | Rulebook p. 12 | Verified | Card text can override. | Taught only (content test checks the reference resolves) |
| `retreat` | To retreat, discard Energy from your Active Pokémon equal to its Retreat Cost, then switch it with a Benched Pokémon. Damage and attached cards stay with each Pokémon. | Rulebook p. 12 (step E) | Verified | Asleep or Paralyzed Pokémon cannot retreat. | engine.test.ts: retreat discards exactly the Retreat Cost |
| `retreat-once` | You may retreat only once per turn, and you can still attack after retreating. | Rulebook p. 12 | Verified | Card text can override. | engine.test.ts: can still attack after retreating |
| `abilities` | Abilities are not attacks. Each one works the way its own text says, and using one does not end your turn. | Rulebook p. 12 (step F) | Verified | Card text can override. | Taught only (content test checks the reference resolves) |
| `energy-cost` | To use an attack, the Pokémon needs Energy attached that matches the symbols in the attack's cost. | Rulebook p. 6; p. 13 | Verified | Card text can override. | engine.test.ts: Energy costs |
| `colorless` | A Colorless symbol in a cost can be paid with any type of Energy. | Rulebook p. 6; p. 13 | Verified | Card text can override. | engine.test.ts: Colorless accepts any type |
| `attack-ends-turn` | Attacking ends your turn, so do your other actions first. | Rulebook p. 13 (step 3) | Verified | Card text can override. | engine.test.ts: attacking ends the turn |
| `first-player-no-attack` | The player who goes first does not attack on the first turn of the game. | Rulebook p. 13 | Verified | Card text can override. | engine.test.ts: first player cannot attack on turn 1 |
| `energy-stays` | Using an attack does not use up the attached Energy. It stays attached unless a card says to discard it. | Rulebook p. 13 (attached Energy is checked, not spent); p. 12 (retreat is the normal way Energy is discarded) | Partially verified (inferred from pp. 12–13; not stated in one sentence) | Some attacks tell you to discard Energy. | engine.test.ts: attached Energy stays |
| `weakness-resistance` | If the Defending Active Pokémon has Weakness to the attacker's type, it takes more damage. If it has Resistance, it takes less. The amount is printed on the card. Benched Pokémon do not apply Weakness or Resistance. | Rulebook p. 14; damage steps on p. 20 | Verified | Card text can override. | engine.test.ts: Weakness doubles damage (Resistance not modeled) |
| `damage-counters` | Put 1 damage counter on a Pokémon for each 10 damage it takes. | Rulebook p. 14 (step C) | Verified | Card text can override. | Taught only (content test checks the reference resolves) |
| `knock-out` | A Pokémon whose damage is at least its HP is Knocked Out. It and its attached cards go to its owner's discard pile. | Rulebook p. 14 | Verified | Card text can override. | engine.test.ts: Knock Out gives a Prize |
| `prize-take` | When you Knock Out your opponent's Pokémon, you take 1 of your own Prize cards and put it into your hand. | Rulebook p. 7; p. 14 | Verified | Some Pokémon, like Pokémon ex, give more Prize cards (p. 26). | engine.test.ts: Knock Out gives the attacker one of their own Prizes |
| `promote` | The player whose Active Pokémon was Knocked Out picks a new Active Pokémon from their Bench. | Rulebook p. 14 | Verified | Card text can override. | engine.test.ts: knockout-prize scenario; e2e practice.spec.ts rival promotion |
| `win-three-ways` | You win if you take all your Prize cards, if your opponent has no Pokémon in play, or if your opponent cannot draw at the start of their turn. | Rulebook p. 3; p. 8 (How to Win the Game); p. 14 | Verified | If both players win at the same time, play a tiebreaker game (p. 21). | engine.test.ts: last Prize wins; last Pokémon wins; cannot draw loses |
| `pokemon-ex-prizes` | When a Pokémon ex is Knocked Out, the opponent takes 2 Prize cards. | Rulebook p. 26 (Appendix 5) | Verified | Card text can override. | Taught only (content test checks the reference resolves) |
| `checkup` | Pokémon Checkup happens between turns. Special Conditions are handled then. | Rulebook p. 15 | Verified | Card text can override. | Taught only (content test checks the reference resolves) |
| `special-conditions` | Special Conditions are Asleep, Burned, Confused, Paralyzed, and Poisoned. They affect only Active Pokémon and end when the Pokémon moves to the Bench or evolves. | Rulebook pp. 15–16 | Verified | Card text can override. | Taught only (content test checks the reference resolves) |
| `card-text-wins` | Real card text can change these general rules. When a card says something different, follow the card. | Rulebook pp. 7, 11, 12 (general rules apply unless a card says otherwise) | Partially verified (general principle seen on several pages; no single summary sentence recorded) | Card text can override. | Taught only (content test checks the reference resolves) |

All rows: source edition July 2026 web rulebook, accessed 2026-11-25. The same registry lives in `src/content/rules.ts`, and the in-app **Sources** page (`/sources`) shows every rule with its page.
