import { makeInstance, type InstanceSpec } from "@/lib/game/engine";
import type { Action, CardInstance, GameState, Phase, PlayerId, PlayerState, ScenarioId } from "@/lib/game/types";
import { ruleRef } from "./rules";
import type { RuleRef } from "./types";

/**
 * Authored practice scenarios. Each one is a small, fixed slice of a regular
 * game with reduced card and Prize counts, using teaching cards only.
 */

type Zone = [iid: string, spec: InstanceSpec][];
type Side = { active?: [string, InstanceSpec]; bench?: Zone; hand?: Zone; deck?: Zone; prizes?: Zone; discard?: Zone; turnCount: number };

export type ScenarioDef = {
  id: ScenarioId;
  title: string;
  /** One line for the child. */
  goal: string;
  /** What is smaller or simpler than a regular game. */
  reduced: string[];
  supported: string[];
  omitted: string[];
  ruleRefs: RuleRef[];
  build: () => GameState;
  isComplete: (s: GameState) => boolean;
  hint: (s: GameState) => string;
  /** Your actions on a valid path. The rival acts by its script in between. Used by tests. */
  solution: Action[];
  /** A common mistake and the reason code the engine must give. Used by tests and shown as a tip. */
  illegalExample: { setup: Action[]; action: Action; reason: string };
  recap: string[];
  /** Listed on /practice. */
  listed: boolean;
};

function side(owner: PlayerId, s: Side, cards: Record<string, CardInstance>): PlayerState {
  const put = (z: Zone = []) => z.map(([iid, spec]) => {
    cards[iid] = makeInstance(owner, iid, spec);
    (spec.attached ?? []).forEach((e) => {
      cards[e] = makeInstance(owner, e, { cardId: energyIdFromIid(e) });
    });
    return iid;
  });
  return {
    active: s.active ? put([s.active])[0] : null,
    bench: put(s.bench),
    hand: put(s.hand),
    deck: put(s.deck),
    prizes: put(s.prizes),
    discard: put(s.discard),
    turnCount: s.turnCount,
    flags: { energyAttached: false, supporterPlayed: false, retreated: false, evolvedThisTurn: [] },
  };
}

/** Attached Energy ids are written like "y-att-lightning-1". */
function energyIdFromIid(iid: string): string {
  const m = iid.match(/att-([a-z]+)-/);
  if (!m) throw new Error(`Attached card id must look like x-att-<type>-n: ${iid}`);
  return `${m[1]}-energy`;
}

function build(id: ScenarioId, o: { first: PlayerId; current: PlayerId; phase: Phase; you: Side; rival: Side }): GameState {
  const cards: Record<string, CardInstance> = {};
  return {
    version: 1,
    scenarioId: id,
    cards,
    players: { you: side("you", o.you, cards), rival: side("rival", o.rival, cards) },
    current: o.current,
    firstPlayer: o.first,
    phase: o.phase,
    pending: null,
    outcome: null,
    log: [],
    events: [],
    attackHistory: [],
  };
}

const c = (cardId: string, extra: Omit<InstanceSpec, "cardId"> = {}): InstanceSpec => ({ cardId, ...extra });
const prizes = (p: string, n: number, cardId = "fire-energy"): Zone => Array.from({ length: n }, (_, i) => [`${p}-prize-${i + 1}`, c(cardId)]);
const deck = (p: string, ids: string[]): Zone => ids.map((id, i) => [`${p}-deck-${i + 1}`, c(id)]);

const rivalSide = (extra: Partial<Side> = {}): Side => ({
  active: ["r-pebblet", c("pebblet")],
  bench: [["r-bubbit", c("bubbit")]],
  hand: [["r-hand-1", c("fighting-energy")], ["r-hand-2", c("fighting-energy")]],
  deck: deck("r", ["fighting-energy", "water-energy", "fighting-energy", "water-energy", "fighting-energy", "water-energy"]),
  prizes: prizes("r", 2, "water-energy"),
  turnCount: 1,
  ...extra,
});

const yourActive = (s: GameState) => {
  const a = s.players.you.active;
  return a ? s.cards[a].cardId : null;
};

// ---------- Scenario: attach and attack ----------

const attachAttackBase = (id: ScenarioId, phase: Phase) =>
  build(id, {
    first: "rival",
    current: "you",
    phase,
    you: {
      active: ["y-sparkit", c("sparkit", { attached: ["y-att-lightning-1"] })],
      bench: [],
      hand: [["y-grass", c("grass-energy")], ["y-lightning", c("lightning-energy")]],
      deck: deck("y", ["water-energy", "leaflet", "fire-energy", "grass-energy", "water-energy", "fire-energy"]),
      prizes: prizes("y", 2),
      turnCount: 1,
    },
    rival: rivalSide(),
  });

const usedBoltDash = (s: GameState) => s.attackHistory.some((a) => a.player === "you" && a.attack === "Bolt Dash");

const attachAttackHint = (s: GameState) => {
  if (s.phase === "draw" && s.current === "you") return "Start your turn: tap Draw a card.";
  if (s.current !== "you") return "It's the rival's turn. Tap “See rival's next move”.";
  if (!s.players.you.flags.energyAttached) return "Bolt Dash needs 1 Lightning and 1 of any Energy. Sparkit has 1 Lightning. Attach 1 more Energy from your hand to Sparkit.";
  return "Sparkit has 2 Energy now. Tap Sparkit's Bolt Dash attack!";
};

// ---------- Scenario: Knock Out and Prize ----------

const knockoutBase = (id: ScenarioId, phase: Phase) =>
  build(id, {
    first: "rival",
    current: "you",
    phase,
    you: {
      active: ["y-sparkit", c("sparkit", { attached: ["y-att-lightning-1", "y-att-lightning-2"] })],
      bench: [["y-leaflet", c("leaflet")]],
      hand: [["y-fighting", c("fighting-energy")]],
      deck: deck("y", ["water-energy", "fire-energy", "grass-energy", "water-energy", "fire-energy"]),
      prizes: prizes("y", 2),
      turnCount: 2,
    },
    rival: rivalSide({ active: ["r-leaflet", c("leaflet", { damage: 30 })], bench: [["r-pebblet", c("pebblet")]], turnCount: 2 }),
  });

const tookPrizeAndPromoted = (s: GameState) => s.players.you.prizes.length < 2 && s.log.some((l) => l.player === "rival" && /moved into the Active Spot/.test(l.text));

const knockoutHint = (s: GameState) => {
  if (s.pending?.kind === "take-prize" && s.pending.player === "you") return "You Knocked Out a Pokémon! Tap one of YOUR face-down Prize cards to put it in YOUR hand.";
  if (s.pending?.kind === "promote" && s.pending.player === "rival") return "The rival needs a new Active Pokémon. Tap “See rival's next move”.";
  if (s.phase === "draw" && s.current === "you") return "Start your turn: tap Draw a card.";
  if (s.current !== "you") return "It's the rival's turn. Tap “See rival's next move”.";
  return "Leaflet has 50 HP and already has 3 damage counters (30 damage). Which attack adds enough damage to reach 50?";
};

// ---------- Scenario: evolve and retreat ----------

const evolveBase = (id: ScenarioId, phase: Phase) =>
  build(id, {
    first: "you",
    current: "you",
    phase,
    you: {
      active: ["y-leaflet", c("leaflet", { damage: 30, attached: ["y-att-grass-1"] })],
      bench: [["y-sparkit", c("sparkit", { attached: ["y-att-lightning-1"] })]],
      hand: [["y-voltail", c("voltail")], ["y-sparkit-2", c("sparkit")], ["y-whistle", c("swap-whistle")], ["y-lightning", c("lightning-energy")]],
      deck: deck("y", ["water-energy", "fire-energy", "grass-energy", "water-energy", "fire-energy"]),
      prizes: prizes("y", 2),
      turnCount: 2,
    },
    rival: rivalSide({ active: ["r-cindercub", c("cindercub")], turnCount: 1 }),
  });

const voltailActive = (s: GameState) => yourActive(s) === "voltail";

const evolveHint = (s: GameState) => {
  if (s.phase === "draw" && s.current === "you") return "Start your turn: tap Draw a card.";
  if (s.current !== "you") return "It's the rival's turn. Tap “See rival's next move”.";
  if (!s.events.includes("evolved")) return "Voltail says “Evolves from Sparkit”. Put Voltail on the Sparkit that was already on your Bench.";
  if (!voltailActive(s)) return "Now move Voltail into the Active Spot. Retreat Leaflet (it costs 1 Energy), or play Swap Whistle.";
  return "Voltail is Active! It needs 2 Lightning Energy to use Thunder Tail.";
};

// ---------- Scenario: final walkthrough ----------

const finalBase = () =>
  build("final-walkthrough", {
    first: "rival",
    current: "you",
    phase: "draw",
    you: {
      active: ["y-bubbit", c("bubbit", { attached: ["y-att-water-1"], damage: 10, enteredOnTurn: 0 })],
      bench: [["y-sparkit", c("sparkit", { attached: ["y-att-lightning-1"], enteredOnTurn: 1 })]],
      hand: [["y-voltail", c("voltail")], ["y-cindercub", c("cindercub")]],
      deck: deck("y", ["lightning-energy", "fire-energy", "grass-energy", "water-energy"]),
      prizes: prizes("y", 1),
      turnCount: 2,
    },
    rival: rivalSide({ active: ["r-pebblet", c("pebblet")], bench: [["r-leaflet", c("leaflet")]], turnCount: 2 }),
  });

const finalHint = (s: GameState) => {
  const you = s.players.you;
  if (s.outcome?.winner === "you") return "You won by taking your last Prize card!";
  if (s.pending?.kind === "take-prize" && s.pending.player === "you") return "Take your last Prize card!";
  if (s.current !== "you" || s.pending?.player === "rival") return "It's the rival's move. Tap “See rival's next move”.";
  if (s.phase === "draw") return "Step 1: Draw a card.";
  if (!s.events.includes("evolved")) return "Step 2: Sparkit has been on your Bench since last turn. Evolve it with Voltail.";
  if (!you.flags.energyAttached) return "Step 3: Attach the Lightning Energy you drew to Voltail.";
  if (yourActive(s) !== "voltail") return "Step 4: Retreat Bubbit (discard 1 Energy) so Voltail becomes Active.";
  return "Step 5: Voltail has 2 Lightning Energy. Use Thunder Tail!";
};

export const SCENARIOS: Record<ScenarioId, ScenarioDef> = {
  "attach-attack": {
    id: "attach-attack",
    title: "Power up and attack",
    goal: "Attach 1 Energy, then use Sparkit's Bolt Dash.",
    reduced: ["Each player has only 2 Prize cards and a small deck.", "The game starts in the middle, on your first turn. The rival went first."],
    supported: ["Draw", "Attach 1 Energy per turn", "Attack with matching Energy", "Scripted rival turn"],
    omitted: ["Abilities", "Special Conditions", "Most Trainer cards"],
    ruleRefs: [ruleRef("draw-start"), ruleRef("energy-once"), ruleRef("energy-cost"), ruleRef("colorless"), ruleRef("attack-ends-turn"), ruleRef("energy-stays")],
    build: () => attachAttackBase("attach-attack", "draw"),
    isComplete: usedBoltDash,
    hint: attachAttackHint,
    solution: [{ type: "draw" }, { type: "attach-energy", energy: "y-grass", target: "y-sparkit" }, { type: "attack", attackIndex: 1 }],
    illegalExample: {
      setup: [{ type: "draw" }, { type: "attach-energy", energy: "y-grass", target: "y-sparkit" }],
      action: { type: "attach-energy", energy: "y-lightning", target: "y-sparkit" },
      reason: "energy-already-attached",
    },
    recap: ["You drew 1 card to start your turn, like in a real game.", "You attached just 1 Energy. That's the normal limit each turn.", "Bolt Dash's Colorless symbol let any Energy count.", "After the attack, the Energy stayed on Sparkit."],
    listed: true,
  },
  "knockout-prize": {
    id: "knockout-prize",
    title: "Knock Out and take a Prize",
    goal: "Knock Out the rival's Leaflet and take one of your Prize cards.",
    reduced: ["Each player has only 2 Prize cards instead of 6.", "The game starts in the middle. Leaflet already has damage on it."],
    supported: ["Damage counters", "Knock Out", "Taking your own Prize card", "Rival chooses a new Active Pokémon"],
    omitted: ["Weakness and Resistance (no matching types here)", "Pokémon ex (2 Prizes)", "Special Conditions"],
    ruleRefs: [ruleRef("damage-counters"), ruleRef("knock-out"), ruleRef("prize-take"), ruleRef("promote")],
    build: () => knockoutBase("knockout-prize", "draw"),
    isComplete: tookPrizeAndPromoted,
    hint: knockoutHint,
    solution: [{ type: "draw" }, { type: "attack", attackIndex: 1 }, { type: "take-prize", prize: "y-prize-1" }],
    illegalExample: { setup: [{ type: "draw" }], action: { type: "take-prize", prize: "y-prize-1" }, reason: "no-pending-choice" },
    recap: ["40 damage means 4 damage counters.", "Leaflet had 50 HP, so 5 counters Knocked it Out.", "You took one of YOUR Prize cards into YOUR hand.", "The rival picked a new Active Pokémon from their Bench."],
    listed: true,
  },
  "evolve-retreat": {
    id: "evolve-retreat",
    title: "Evolve and retreat",
    goal: "Evolve Sparkit into Voltail, then make Voltail your Active Pokémon.",
    reduced: ["Each player has only 2 Prize cards and a small deck.", "The game starts on your second turn."],
    supported: ["Evolving a Pokémon that was in play at the start of your turn", "Retreat by discarding Energy", "Switching with an Item card", "Attach and attack"],
    omitted: ["Stage 2 Pokémon", "Special Conditions that stop retreating"],
    ruleRefs: [ruleRef("evolve-rules"), ruleRef("evolve-keeps"), ruleRef("retreat"), ruleRef("retreat-once"), ruleRef("trainer-types")],
    build: () => evolveBase("evolve-retreat", "draw"),
    isComplete: voltailActive,
    hint: evolveHint,
    solution: [{ type: "draw" }, { type: "evolve", card: "y-voltail", target: "y-sparkit" }, { type: "retreat", newActive: "y-voltail", discard: ["y-att-grass-1"] }],
    illegalExample: { setup: [{ type: "draw" }], action: { type: "evolve", card: "y-voltail", target: "y-leaflet" }, reason: "evolve-name-mismatch" },
    recap: ["Voltail went on top of Sparkit, because its card says “Evolves from Sparkit”.", "Voltail kept Sparkit's Energy.", "Retreating cost Energy. Swap Whistle switches without discarding Energy.", "A Sparkit played this turn has to wait a turn before it can evolve."],
    listed: true,
  },
  "final-walkthrough": {
    id: "final-walkthrough",
    title: "Put it all together",
    goal: "Draw, evolve, attach, retreat, attack, and take your last Prize card to win!",
    reduced: ["You have only 1 Prize card left, so the game ends quickly.", "The game starts near the end, on your second turn."],
    supported: ["Draw", "Evolve", "Attach Energy", "Retreat", "Attack", "Knock Out", "Take a Prize", "Winning by taking your last Prize"],
    omitted: ["Abilities", "Special Conditions", "Weakness and Resistance", "Pokémon ex"],
    ruleRefs: [ruleRef("turn-parts"), ruleRef("evolve-rules"), ruleRef("energy-once"), ruleRef("retreat"), ruleRef("knock-out"), ruleRef("prize-take"), ruleRef("win-three-ways")],
    build: finalBase,
    isComplete: (s) => s.outcome?.winner === "you",
    hint: finalHint,
    solution: [
      { type: "draw" },
      { type: "evolve", card: "y-voltail", target: "y-sparkit" },
      { type: "attach-energy", energy: "y-deck-1", target: "y-voltail" },
      { type: "retreat", newActive: "y-voltail", discard: ["y-att-water-1"] },
      { type: "attack", attackIndex: 0 },
      { type: "take-prize", prize: "y-prize-1" },
    ],
    illegalExample: { setup: [{ type: "draw" }, { type: "evolve", card: "y-voltail", target: "y-sparkit" }], action: { type: "retreat", newActive: "y-voltail", discard: [] }, reason: "retreat-cost-wrong" },
    recap: ["You drew, evolved, attached, retreated, and attacked, in that order.", "Taking your last Prize card won the game.", "In a regular game you start with 6 Prize cards.", "You can also win if the rival has no Pokémon left in play, or can't draw at the start of their turn."],
    listed: true,
  },
  "lesson-energy": {
    id: "lesson-energy",
    title: "Power up Sparkit",
    goal: "Attach 1 Energy to Sparkit, then use Bolt Dash.",
    reduced: ["A tiny practice board. You already drew your card this turn."],
    supported: ["Attach 1 Energy per turn", "Attack with matching Energy"],
    omitted: ["Everything else"],
    ruleRefs: [ruleRef("energy-once"), ruleRef("energy-cost"), ruleRef("colorless")],
    build: () => attachAttackBase("lesson-energy", "main"),
    isComplete: usedBoltDash,
    hint: attachAttackHint,
    solution: [{ type: "attach-energy", energy: "y-grass", target: "y-sparkit" }, { type: "attack", attackIndex: 1 }],
    illegalExample: { setup: [{ type: "attach-energy", energy: "y-grass", target: "y-sparkit" }], action: { type: "attach-energy", energy: "y-lightning", target: "y-sparkit" }, reason: "energy-already-attached" },
    recap: ["1 Energy attachment per turn.", "Colorless means any Energy works."],
    listed: false,
  },
  "lesson-knockout": {
    id: "lesson-knockout",
    title: "Knock Out Leaflet",
    goal: "Knock Out Leaflet and take a Prize card.",
    reduced: ["A tiny practice board with 2 Prize cards each. You already drew your card this turn."],
    supported: ["Damage counters", "Knock Out", "Taking a Prize"],
    omitted: ["Everything else"],
    ruleRefs: [ruleRef("damage-counters"), ruleRef("knock-out"), ruleRef("prize-take")],
    build: () => knockoutBase("lesson-knockout", "main"),
    isComplete: (s) => s.events.includes("took-prize") && s.log.some((l) => l.player === "you" && /took a Prize/.test(l.text)),
    hint: knockoutHint,
    solution: [{ type: "attack", attackIndex: 1 }, { type: "take-prize", prize: "y-prize-2" }],
    illegalExample: { setup: [], action: { type: "take-prize", prize: "y-prize-1" }, reason: "no-pending-choice" },
    recap: ["Knock Out → take 1 of your own Prize cards."],
    listed: false,
  },
  "lesson-evolve": {
    id: "lesson-evolve",
    title: "Evolve Sparkit",
    goal: "Evolve the Sparkit that was already on your Bench.",
    reduced: ["A tiny practice board on your second turn. You already drew your card."],
    supported: ["Evolving", "Putting a Basic Pokémon on the Bench"],
    omitted: ["Everything else"],
    ruleRefs: [ruleRef("evolve-rules"), ruleRef("evolve-keeps"), ruleRef("bench-basics")],
    build: () => evolveBase("lesson-evolve", "main"),
    isComplete: (s) => s.events.includes("evolved"),
    hint: evolveHint,
    solution: [{ type: "evolve", card: "y-voltail", target: "y-sparkit" }],
    illegalExample: { setup: [{ type: "play-basic", card: "y-sparkit-2" }], action: { type: "evolve", card: "y-voltail", target: "y-sparkit-2" }, reason: "evolve-new-pokemon" },
    recap: ["Evolve a Pokémon that was in play when your turn started.", "It keeps its Energy and damage."],
    listed: false,
  },
  "lesson-retreat": {
    id: "lesson-retreat",
    title: "Retreat Leaflet",
    goal: "Retreat Leaflet so Sparkit becomes your Active Pokémon.",
    reduced: ["A tiny practice board on your second turn. You already drew your card."],
    supported: ["Retreat", "Switching with an Item card"],
    omitted: ["Everything else"],
    ruleRefs: [ruleRef("retreat"), ruleRef("retreat-once")],
    build: () => evolveBase("lesson-retreat", "main"),
    isComplete: (s) => s.events.includes("retreated"),
    hint: (s) => (s.events.includes("switched") ? "Swap Whistle switched without paying Energy. Now try a real retreat: it costs Energy." : "Leaflet's Retreat Cost is 1 Energy. Tap Retreat, pick a Bench Pokémon, and discard 1 Energy."),
    solution: [{ type: "retreat", newActive: "y-sparkit", discard: ["y-att-grass-1"] }],
    illegalExample: { setup: [{ type: "retreat", newActive: "y-sparkit", discard: ["y-att-grass-1"] }], action: { type: "retreat", newActive: "y-leaflet", discard: ["y-att-lightning-1"] }, reason: "already-retreated" },
    recap: ["Retreat: discard Energy equal to the Retreat Cost, then switch.", "Just once per turn."],
    listed: false,
  },
};

export const LISTED_SCENARIOS = Object.values(SCENARIOS).filter((s) => s.listed);

export function getScenario(id: string): ScenarioDef | undefined {
  return (SCENARIOS as Record<string, ScenarioDef>)[id];
}
