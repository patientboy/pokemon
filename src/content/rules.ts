import type { RuleRef } from "./types";
import { ACCESS_DATE, type SourceId } from "./sources";

/**
 * Rule registry: every rule this app teaches or enforces.
 * Claims are our own plain-language wording, not rulebook text.
 * "section" is the printed page in the July 2026 web rulebook unless noted.
 */
export type RuleId =
  | "deck-60"
  | "four-copies"
  | "opening-hand-7"
  | "prizes-6"
  | "active-one"
  | "bench-5"
  | "setup-order"
  | "mulligan"
  | "mulligan-extra-draw"
  | "turn-parts"
  | "draw-start"
  | "deck-out"
  | "bench-basics"
  | "evolve-rules"
  | "evolve-keeps"
  | "energy-once"
  | "trainer-types"
  | "supporter-once"
  | "first-player-no-supporter"
  | "stadium-rules"
  | "retreat"
  | "retreat-once"
  | "abilities"
  | "energy-cost"
  | "colorless"
  | "attack-ends-turn"
  | "first-player-no-attack"
  | "energy-stays"
  | "weakness-resistance"
  | "damage-counters"
  | "knock-out"
  | "prize-take"
  | "promote"
  | "win-three-ways"
  | "pokemon-ex-prizes"
  | "checkup"
  | "special-conditions"
  | "card-text-wins";

export type Rule = {
  id: RuleId;
  claim: string;
  sourceId: SourceId;
  section: string;
  exceptions?: string;
};

export const RULES: Record<RuleId, Rule> = {
  "deck-60": { id: "deck-60", claim: "Each player plays with their own 60-card deck.", sourceId: "rulebook-me05", section: "p. 7 (Deck), p. 8 (Setting Up to Play)" },
  "four-copies": { id: "four-copies", claim: "A deck may hold at most 4 cards with the same name, except Basic Energy.", sourceId: "rulebook-me05", section: "p. 21 (Pokémon names)", exceptions: "The Learn to Play page notes this for Standard format play." },
  "opening-hand-7": { id: "opening-hand-7", claim: "Each player draws 7 cards to start.", sourceId: "rulebook-me05", section: "p. 7 (Hand), p. 8 step 3" },
  "prizes-6": { id: "prizes-6", claim: "Each player sets aside the top 6 cards of their deck, face down, as Prize cards.", sourceId: "rulebook-me05", section: "p. 7 (Prize cards), p. 8 step 7" },
  "active-one": { id: "active-one", claim: "Each player always has exactly one Active Pokémon.", sourceId: "rulebook-me05", section: "p. 7 (Active Spot)" },
  "bench-5": { id: "bench-5", claim: "Each player may have up to 5 Pokémon on their Bench.", sourceId: "rulebook-me05", section: "p. 7 (Bench)" },
  "setup-order": { id: "setup-order", claim: "Setup: flip a coin to choose who goes first, shuffle and draw 7, place a Basic Pokémon face down as Active, up to 5 more Basics on the Bench, set out 6 Prizes, then flip your Pokémon face up.", sourceId: "rulebook-me05", section: "p. 8 (Setting Up to Play)" },
  "mulligan": { id: "mulligan", claim: "A hand with no Basic Pokémon is a mulligan: show it, shuffle it into your deck, and draw 7 again.", sourceId: "rulebook-me05", section: "p. 8; full timing on p. 18" },
  "mulligan-extra-draw": { id: "mulligan-extra-draw", claim: "Each time your opponent takes a mulligan, you may draw 1 extra card.", sourceId: "rulebook-me05", section: "p. 8; full timing on p. 18", exceptions: "If both players have no Basic, both reveal and start over (p. 18)." },
  "turn-parts": { id: "turn-parts", claim: "A turn is: draw a card, then do actions in any order, then attack (which ends your turn).", sourceId: "rulebook-me05", section: "p. 9 (Parts of a Turn)" },
  "draw-start": { id: "draw-start", claim: "Every turn starts by drawing a card.", sourceId: "rulebook-me05", section: "p. 10" },
  "deck-out": { id: "deck-out", claim: "If you cannot draw at the start of your turn, you lose.", sourceId: "rulebook-me05", section: "p. 10; p. 21", exceptions: "Being unable to draw because a card told you to draw does not make you lose (p. 21)." },
  "bench-basics": { id: "bench-basics", claim: "You may put Basic Pokémon from your hand onto your Bench, as many as you like, up to 5 on the Bench.", sourceId: "rulebook-me05", section: "p. 10" },
  "evolve-rules": { id: "evolve-rules", claim: "You can evolve a Pokémon that was already in play when your turn began. Nobody evolves on their own first turn, and a Pokémon cannot evolve twice in one turn.", sourceId: "rulebook-me05", section: "p. 11 (Evolution notes)", exceptions: "A card's text can allow it." },
  "evolve-keeps": { id: "evolve-keeps", claim: "When a Pokémon evolves it keeps its attached cards and damage counters. Special Conditions and attack effects on it end.", sourceId: "rulebook-me05", section: "p. 11" },
  "energy-once": { id: "energy-once", claim: "You may attach 1 Energy card from your hand to one of your Pokémon once per turn.", sourceId: "rulebook-me05", section: "p. 11 (step C)", exceptions: "Card effects can attach more." },
  "trainer-types": { id: "trainer-types", claim: "Trainer cards are Items, Supporters, Stadiums, and Pokémon Tools.", sourceId: "rulebook-me05", section: "p. 6; p. 12" },
  "supporter-once": { id: "supporter-once", claim: "You may play only 1 Supporter card each turn. Items and Pokémon Tools have no such limit.", sourceId: "rulebook-me05", section: "p. 12" },
  "first-player-no-supporter": { id: "first-player-no-supporter", claim: "The player who goes first cannot play a Supporter on their first turn.", sourceId: "rulebook-me05", section: "p. 12" },
  "stadium-rules": { id: "stadium-rules", claim: "A Stadium stays in play. Only one Stadium can be in play, and you may play only 1 Stadium each turn.", sourceId: "rulebook-me05", section: "p. 12" },
  "retreat": { id: "retreat", claim: "To retreat, discard Energy from your Active Pokémon equal to its Retreat Cost, then switch it with a Benched Pokémon. Damage and attached cards stay with each Pokémon.", sourceId: "rulebook-me05", section: "p. 12 (step E)", exceptions: "Asleep or Paralyzed Pokémon cannot retreat." },
  "retreat-once": { id: "retreat-once", claim: "You may retreat only once per turn, and you can still attack after retreating.", sourceId: "rulebook-me05", section: "p. 12" },
  "abilities": { id: "abilities", claim: "Abilities are not attacks. Each one works the way its own text says, and using one does not end your turn.", sourceId: "rulebook-me05", section: "p. 12 (step F)" },
  "energy-cost": { id: "energy-cost", claim: "To use an attack, the Pokémon needs Energy attached that matches the symbols in the attack's cost.", sourceId: "rulebook-me05", section: "p. 6; p. 13" },
  "colorless": { id: "colorless", claim: "A Colorless symbol in a cost can be paid with any type of Energy.", sourceId: "rulebook-me05", section: "p. 6; p. 13" },
  "attack-ends-turn": { id: "attack-ends-turn", claim: "Attacking ends your turn, so do your other actions first.", sourceId: "rulebook-me05", section: "p. 13 (step 3)" },
  "first-player-no-attack": { id: "first-player-no-attack", claim: "The player who goes first does not attack on the first turn of the game.", sourceId: "rulebook-me05", section: "p. 13" },
  "energy-stays": { id: "energy-stays", claim: "Using an attack does not use up the attached Energy. It stays attached unless a card says to discard it.", sourceId: "rulebook-me05", section: "p. 13 (attached Energy is checked, not spent); p. 12 (retreat is the normal way Energy is discarded)", exceptions: "Some attacks tell you to discard Energy." },
  "weakness-resistance": { id: "weakness-resistance", claim: "If the Defending Active Pokémon has Weakness to the attacker's type, it takes more damage. If it has Resistance, it takes less. The amount is printed on the card. Benched Pokémon do not apply Weakness or Resistance.", sourceId: "rulebook-me05", section: "p. 14; damage steps on p. 20" },
  "damage-counters": { id: "damage-counters", claim: "Put 1 damage counter on a Pokémon for each 10 damage it takes.", sourceId: "rulebook-me05", section: "p. 14 (step C)" },
  "knock-out": { id: "knock-out", claim: "A Pokémon whose damage is at least its HP is Knocked Out. It and its attached cards go to its owner's discard pile.", sourceId: "rulebook-me05", section: "p. 14" },
  "prize-take": { id: "prize-take", claim: "When you Knock Out your opponent's Pokémon, you take 1 of your own Prize cards and put it into your hand.", sourceId: "rulebook-me05", section: "p. 7; p. 14", exceptions: "Some Pokémon, like Pokémon ex, give more Prize cards (p. 26)." },
  "promote": { id: "promote", claim: "The player whose Active Pokémon was Knocked Out picks a new Active Pokémon from their Bench.", sourceId: "rulebook-me05", section: "p. 14" },
  "win-three-ways": { id: "win-three-ways", claim: "You win if you take all your Prize cards, if your opponent has no Pokémon in play, or if your opponent cannot draw at the start of their turn.", sourceId: "rulebook-me05", section: "p. 3; p. 8 (How to Win the Game); p. 14", exceptions: "If both players win at the same time, play a tiebreaker game (p. 21)." },
  "pokemon-ex-prizes": { id: "pokemon-ex-prizes", claim: "When a Pokémon ex is Knocked Out, the opponent takes 2 Prize cards.", sourceId: "rulebook-me05", section: "p. 26 (Appendix 5)" },
  "checkup": { id: "checkup", claim: "Pokémon Checkup happens between turns. Special Conditions are handled then.", sourceId: "rulebook-me05", section: "p. 15" },
  "special-conditions": { id: "special-conditions", claim: "Special Conditions are Asleep, Burned, Confused, Paralyzed, and Poisoned. They affect only Active Pokémon and end when the Pokémon moves to the Bench or evolves.", sourceId: "rulebook-me05", section: "pp. 15–16" },
  "card-text-wins": { id: "card-text-wins", claim: "Real card text can change these general rules. When a card says something different, follow the card.", sourceId: "rulebook-me05", section: "pp. 7, 11, 12 (general rules apply unless a card says otherwise)" },
};

export function ruleRef(id: RuleId): RuleRef {
  const r = RULES[id];
  return { ruleId: id, sourceId: r.sourceId, section: r.section, verifiedOn: ACCESS_DATE };
}
