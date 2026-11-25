# Rules and source review

Research date: November 25, 2026. This is a starting reference, not certification that every current rule has been reviewed.

## Official sources

1. User's learning page: https://tcg.pokemon.com/en-us/learn/ . Automated access returned an access-protection iframe, so the page's lessons and videos were not inspected. Link it in Parent resources; do not claim to have mirrored its contents.
2. Accessible official Scarlet & Violet-era rulebook: https://assets.pokemon.com/assets/cms2/pdf/trading-card-game/rulebook/par_rulebook_en.pdf . Useful historical baseline, especially printed pages 6–14. Its advanced rules may be superseded.
3. Accessible official Sword & Shield-era rulebook: https://assets.pokemon.com/assets/cms2/pdf/trading-card-game/rulebook/swsh9_rulebook_en.pdf . Historical cross-check for turn actions and attacks, printed pages 9–14; not a current-rules authority.
4. Official update: https://professorprogram.pokemon.com/news/11473085 . Published February 26, 2026. Describes changes to advanced effect resolution and replacement of Sudden Death with tiebreaker games. It is not a full current rulebook.
5. Official resources index: https://play.pokemon.com/en-us/resources/rules/ . Use to discover the current English tabletop rulebook and subsequent updates during implementation. Tournament rules and regional rules are distinct from the beginner tabletop baseline.

## Compact baseline to verify before shipping

From source 2, printed pages 6–12: regular play uses 60-card decks, seven-card opening hands, six face-down Prizes, one Active Pokémon and up to five Benched Pokémon. Start with a Basic; a hand without one requires a mulligan. Victory comes from taking all Prizes, leaving the opponent without Pokémon in play, or their inability to draw at the beginning of their turn. A normal turn starts with a draw. Normally one Energy attachment from hand, one Supporter, one Stadium play and one retreat are allowed per turn. The opening player cannot play a Supporter on their first turn. Neither player normally evolves on their first turn, on the turn a Pokémon enters play, or twice on the same Pokémon in one turn. Evolution retains damage and attached cards. Card text can provide exceptions.

From source 3, printed pages 12–14: attack costs require matching Energy; Colorless requirements accept any type. Attacking ends the turn; the opening player cannot attack on the first turn. Normally attacking does not spend attached Energy; specific effects may discard it. Retreat normally discards Energy to pay its cost. Abilities follow their own text.

## Required rule-review artifact

The educator must create `docs/RULE-REVIEW.md` before approving content. For each lesson/scenario mechanic record: rule ID, plain-language claim, official URL, section/page, source edition/date if known, access date, verification status, exceptions, and linked test/scenario IDs.

Find and read the current English tabletop rulebook, check later official updates, and reconcile the baseline above. Do not treat an older accessible PDF as current just because it loads. If current materials are blocked, record that fact, use independently verified baseline mechanics, omit uncertain advanced rules from simulation, and disclose the review limitation in the handoff. Never fabricate a verification date or source content.

Focus extra review on setup/mulligan timing; Prize ownership and variable Prize awards; Energy retention and typed versus Colorless costs; evolving and damage; manual retreat versus card-based switching; opening-player restrictions; damage versus placement of damage counters; and the timing of game-end checks. Verify these topics from sources before encoding expectations in tests. Keep advanced simultaneous outcomes, detailed Special Conditions, tournament procedures, and special card families outside the simulator unless fully implemented and reviewed.

## Presentation rules

- Use original explanations rather than copying official lesson scripts, card text collections, or rulebook passages.
- Include contextual source links in Parent notes and a Rules & sources panel.
- Mark fictional cards and reduced scenarios visibly; never imply a made-up card is an official printing.
- State that real card text can override general rules. A scripted practice allowlist does not cover arbitrary real cards.
- Re-review sources when changing rules, adding mechanics, or making claims about current formats.
