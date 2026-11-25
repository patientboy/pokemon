/**
 * Types for the authored practice engine. This is an educational state
 * machine for a small allowlist of teaching cards, not a full TCG engine.
 */

export type EnergyType = "grass" | "fire" | "water" | "lightning" | "psychic" | "fighting" | "darkness" | "metal" | "dragon" | "colorless";

export type Stage = "basic" | "stage1" | "stage2";

export type AttackDef = {
  name: string;
  cost: EnergyType[];
  damage: number;
};

export type PokemonCardDef = {
  id: string;
  kind: "pokemon";
  name: string;
  stage: Stage;
  evolvesFrom?: string;
  hp: number;
  type: EnergyType;
  attacks: AttackDef[];
  weakness?: { type: EnergyType; multiplier: 2 };
  retreatCost: number;
  description: string;
};

export type EnergyCardDef = {
  id: string;
  kind: "energy";
  name: string;
  energyType: Exclude<EnergyType, "colorless">;
};

/** Only these Trainer effects are simulated. Others are display-only and cannot be played in practice. */
export type TrainerEffect = "switch" | "draw-2" | "display-only";

export type TrainerCardDef = {
  id: string;
  kind: "trainer";
  name: string;
  subtype: "item" | "supporter" | "stadium" | "tool";
  text: string;
  effect: TrainerEffect;
};

export type CardDef = PokemonCardDef | EnergyCardDef | TrainerCardDef;

export type PlayerId = "you" | "rival";

export type CardInstance = {
  iid: string;
  cardId: string;
  owner: PlayerId;
  damage: number;
  /** Instance ids of attached Energy cards. */
  attached: string[];
  /** Instance ids of earlier stages under this card (for evolution). */
  under: string[];
  /** The owner's turn number when this Pokémon was put into play or evolved. 0 = before the game started. */
  enteredOnTurn: number;
};

export type TurnFlags = {
  energyAttached: boolean;
  supporterPlayed: boolean;
  retreated: boolean;
  /** Instance ids that evolved this turn. */
  evolvedThisTurn: string[];
};

export type PlayerState = {
  hand: string[];
  deck: string[];
  active: string | null;
  bench: string[];
  discard: string[];
  prizes: string[];
  /** How many turns this player has started. Their first turn is 1. */
  turnCount: number;
  flags: TurnFlags;
};

export type Phase = "draw" | "main" | "over";

export type PendingChoice =
  | { kind: "take-prize"; player: PlayerId; remaining: number }
  | { kind: "promote"; player: PlayerId };

export type LogEntry = {
  seq: number;
  player: PlayerId;
  text: string;
};

export type Outcome = { winner: PlayerId; reason: "prizes" | "no-pokemon" | "deck-out" };

export type ScenarioId =
  | "attach-attack"
  | "knockout-prize"
  | "evolve-retreat"
  | "final-walkthrough"
  | "lesson-energy"
  | "lesson-knockout"
  | "lesson-evolve"
  | "lesson-retreat";

export type GameState = {
  version: 1;
  scenarioId: ScenarioId;
  cards: Record<string, CardInstance>;
  players: Record<PlayerId, PlayerState>;
  current: PlayerId;
  firstPlayer: PlayerId;
  phase: Phase;
  pending: PendingChoice | null;
  outcome: Outcome | null;
  log: LogEntry[];
  /** Milestones reached, used by scenario goals. */
  events: GameEventKind[];
  attackHistory: { player: PlayerId; pokemon: string; attack: string; damage: number }[];
};

export type GameEventKind = "drew" | "attached-energy" | "played-basic" | "evolved" | "retreated" | "switched" | "played-supporter" | "attacked" | "knocked-out" | "took-prize" | "promoted" | "ended-turn";

export type Action =
  | { type: "draw" }
  | { type: "attach-energy"; energy: string; target: string }
  | { type: "play-basic"; card: string }
  | { type: "evolve"; card: string; target: string }
  | { type: "retreat"; newActive: string; discard: string[] }
  | { type: "play-trainer"; card: string; target?: string }
  | { type: "attack"; attackIndex: number }
  | { type: "take-prize"; prize: string }
  | { type: "promote"; card: string }
  | { type: "end-turn" };

export type ReasonCode =
  | "game-over"
  | "not-your-turn"
  | "must-draw-first"
  | "already-drew"
  | "deck-empty"
  | "pending-choice"
  | "no-pending-choice"
  | "card-not-in-hand"
  | "not-energy"
  | "not-your-pokemon"
  | "energy-already-attached"
  | "not-basic"
  | "bench-full"
  | "not-evolution"
  | "evolve-name-mismatch"
  | "evolve-first-turn"
  | "evolve-new-pokemon"
  | "evolve-twice"
  | "already-retreated"
  | "not-on-bench"
  | "retreat-cost-wrong"
  | "energy-not-attached"
  | "not-trainer"
  | "unsupported-card"
  | "supporter-already-played"
  | "first-turn-no-supporter"
  | "needs-target"
  | "no-bench"
  | "first-turn-no-attack"
  | "no-such-attack"
  | "not-enough-energy"
  | "not-a-prize"
  | "no-active";

export type Validation = { ok: true } | { ok: false; reason: ReasonCode; message: string };
