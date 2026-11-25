import { getCard, getPokemon, ENERGY_LABELS } from "@/content/cards";
import type {
  Action,
  CardInstance,
  EnergyType,
  GameEventKind,
  GameState,
  PlayerId,
  PlayerState,
  ReasonCode,
  Validation,
} from "./types";

/**
 * Pure rules for the practice scenarios. Every function returns new state
 * and never mutates its input. Rule sources: see src/content/rules.ts.
 */

export const other = (p: PlayerId): PlayerId => (p === "you" ? "rival" : "you");

/** The player who must act next: whoever owes a pending choice, else the current player. */
export function actor(state: GameState): PlayerId {
  return state.pending ? state.pending.player : state.current;
}

const fail = (reason: ReasonCode, message: string): Validation => ({ ok: false, reason, message });
const OK: Validation = { ok: true };

export function cardName(state: GameState, iid: string): string {
  const inst = state.cards[iid];
  return inst ? getCard(inst.cardId).name : "that card";
}

export function attachedEnergyTypes(state: GameState, iid: string): Exclude<EnergyType, "colorless">[] {
  const inst = state.cards[iid];
  if (!inst) return [];
  return inst.attached.flatMap((e) => {
    const def = getCard(state.cards[e].cardId);
    return def.kind === "energy" ? [def.energyType] : [];
  });
}

/** True when the attached Energy can pay the cost. Typed symbols need matching Energy; Colorless takes any type. */
export function canPayCost(cost: EnergyType[], attached: EnergyType[]): boolean {
  const pool = [...attached];
  for (const sym of cost.filter((c) => c !== "colorless")) {
    const i = pool.indexOf(sym);
    if (i < 0) return false;
    pool.splice(i, 1);
  }
  return pool.length >= cost.filter((c) => c === "colorless").length;
}

export function describeCost(cost: EnergyType[]): string {
  if (cost.length === 0) return "no Energy";
  const counts = new Map<EnergyType, number>();
  cost.forEach((c) => counts.set(c, (counts.get(c) ?? 0) + 1));
  return [...counts].map(([t, n]) => `${n} ${ENERGY_LABELS[t]}`).join(" and ");
}

/** Damage an attack does to the Defending Active Pokémon, applying Weakness. */
export function attackDamage(state: GameState, attackerIid: string, defenderIid: string, attackIndex: number): number {
  const attacker = getPokemon(state.cards[attackerIid].cardId);
  const defender = getPokemon(state.cards[defenderIid].cardId);
  const base = attacker.attacks[attackIndex]?.damage ?? 0;
  if (base <= 0) return 0;
  return defender.weakness?.type === attacker.type ? base * defender.weakness.multiplier : base;
}

function isFirstPlayersFirstTurn(state: GameState, p: PlayerId) {
  return state.firstPlayer === p && state.players[p].turnCount === 1;
}

function inPlay(ps: PlayerState): string[] {
  return ps.active ? [ps.active, ...ps.bench] : [...ps.bench];
}

export function validateAction(state: GameState, action: Action): Validation {
  if (state.phase === "over" || state.outcome) return fail("game-over", "This practice game is finished. You can restart it to play again.");
  const who = actor(state);
  const ps = state.players[who];

  if (state.pending) {
    const pend = state.pending;
    if (pend.kind === "take-prize") {
      if (action.type !== "take-prize") return fail("pending-choice", "First, take a Prize card. You earned it by Knocking Out a Pokémon!");
      if (!ps.prizes.includes(action.prize)) return fail("not-a-prize", "Pick one of your own face-down Prize cards.");
      return OK;
    }
    if (action.type !== "promote") return fail("pending-choice", "First, choose a Benched Pokémon to move into the Active Spot.");
    if (!ps.bench.includes(action.card)) return fail("not-on-bench", "Choose a Pokémon from the Bench.");
    return OK;
  }
  if (action.type === "take-prize") return fail("no-pending-choice", "You take a Prize card only right after you Knock Out a Pokémon.");
  if (action.type === "promote") return fail("no-pending-choice", "You only choose a new Active Pokémon after yours is Knocked Out.");

  if (state.phase === "draw") {
    if (action.type !== "draw") return fail("must-draw-first", "Every turn starts by drawing a card. Draw first!");
    if (ps.deck.length === 0) return fail("deck-empty", "There are no cards left to draw.");
    return OK;
  }
  if (action.type === "draw") return fail("already-drew", "You already drew your card this turn. You draw just 1 at the start of each turn.");

  const mine = (iid: string) => inPlay(ps).includes(iid);

  switch (action.type) {
    case "attach-energy": {
      if (!ps.hand.includes(action.energy)) return fail("card-not-in-hand", "That card is not in your hand.");
      if (getCard(state.cards[action.energy].cardId).kind !== "energy") return fail("not-energy", "Only Energy cards can be attached this way.");
      if (!mine(action.target)) return fail("not-your-pokemon", "Attach Energy to one of your own Pokémon.");
      if (ps.flags.energyAttached) return fail("energy-already-attached", "You already attached an Energy this turn. You can attach just 1 Energy each turn.");
      return OK;
    }
    case "play-basic": {
      if (!ps.hand.includes(action.card)) return fail("card-not-in-hand", "That card is not in your hand.");
      const def = getCard(state.cards[action.card].cardId);
      if (def.kind !== "pokemon" || def.stage !== "basic") return fail("not-basic", "Only Basic Pokémon go straight onto the Bench. Evolution cards go on top of a Pokémon.");
      if (ps.bench.length >= 5) return fail("bench-full", "Your Bench is full. It holds up to 5 Pokémon.");
      return OK;
    }
    case "evolve": {
      if (!ps.hand.includes(action.card)) return fail("card-not-in-hand", "That card is not in your hand.");
      const def = getCard(state.cards[action.card].cardId);
      if (def.kind !== "pokemon" || def.stage === "basic" || !def.evolvesFrom) return fail("not-evolution", "That is not an Evolution card.");
      if (!mine(action.target)) return fail("not-your-pokemon", "Evolve one of your own Pokémon.");
      const target = state.cards[action.target];
      const targetName = getCard(target.cardId).name;
      if (def.evolvesFrom !== targetName) return fail("evolve-name-mismatch", `${def.name} evolves from ${def.evolvesFrom}, not ${targetName}. Look at the “Evolves from” words on the card.`);
      if (ps.turnCount <= 1) return fail("evolve-first-turn", "Nobody can evolve on their own first turn. Try again next turn!");
      if (ps.flags.evolvedThisTurn.includes(action.target)) return fail("evolve-twice", "That Pokémon already evolved this turn.");
      if (target.enteredOnTurn >= ps.turnCount) return fail("evolve-new-pokemon", `${targetName} just came into play this turn. A Pokémon must wait until your next turn to evolve.`);
      return OK;
    }
    case "retreat": {
      if (!ps.active) return fail("no-active", "You need an Active Pokémon to retreat.");
      if (ps.flags.retreated) return fail("already-retreated", "You already retreated this turn. You can retreat just once each turn.");
      if (ps.bench.length === 0) return fail("no-bench", "You need a Benched Pokémon to switch in.");
      if (!ps.bench.includes(action.newActive)) return fail("not-on-bench", "Choose a Pokémon from your Bench to become Active.");
      const cost = getPokemon(state.cards[ps.active].cardId).retreatCost;
      const att = state.cards[ps.active].attached;
      if (!action.discard.every((e) => att.includes(e)) || new Set(action.discard).size !== action.discard.length) return fail("energy-not-attached", "Discard Energy that is attached to your Active Pokémon.");
      if (att.length < cost) return fail("retreat-cost-wrong", `Retreating ${cardName(state, ps.active)} costs ${cost} Energy, but it has only ${att.length} attached.`);
      if (action.discard.length !== cost) return fail("retreat-cost-wrong", `The Retreat Cost is ${cost}. Discard exactly ${cost} Energy.`);
      return OK;
    }
    case "play-trainer": {
      if (!ps.hand.includes(action.card)) return fail("card-not-in-hand", "That card is not in your hand.");
      const def = getCard(state.cards[action.card].cardId);
      if (def.kind !== "trainer") return fail("not-trainer", "That is not a Trainer card.");
      if (def.effect === "display-only") return fail("unsupported-card", "This teaching card is just for looking at. It can't be played in practice.");
      if (def.subtype === "supporter") {
        if (isFirstPlayersFirstTurn(state, who)) return fail("first-turn-no-supporter", "The player who goes first can't play a Supporter on their very first turn.");
        if (ps.flags.supporterPlayed) return fail("supporter-already-played", "You already played a Supporter this turn. Just 1 Supporter each turn.");
      }
      if (def.effect === "switch") {
        if (ps.bench.length === 0) return fail("no-bench", "You need a Benched Pokémon to switch with.");
        if (!action.target || !ps.bench.includes(action.target)) return fail("needs-target", "Choose a Benched Pokémon to switch in.");
      }
      return OK;
    }
    case "attack": {
      if (!ps.active) return fail("no-active", "You need an Active Pokémon to attack.");
      if (isFirstPlayersFirstTurn(state, who)) return fail("first-turn-no-attack", "The player who goes first can't attack on the very first turn. End your turn instead.");
      const def = getPokemon(state.cards[ps.active].cardId);
      const atk = def.attacks[action.attackIndex];
      if (!atk) return fail("no-such-attack", "That attack is not on this card.");
      if (!canPayCost(atk.cost, attachedEnergyTypes(state, ps.active))) return fail("not-enough-energy", `${atk.name} needs ${describeCost(atk.cost)} Energy. Count the symbols together.`);
      if (!state.players[other(who)].active) return fail("no-active", "There is no Defending Pokémon to attack.");
      return OK;
    }
    case "end-turn":
      return OK;
  }
}

// ---- state helpers (copy-on-write) ----

function clone(state: GameState): GameState {
  return structuredClone(state);
}

function log(s: GameState, player: PlayerId, text: string, ev?: GameEventKind) {
  s.log.push({ seq: s.log.length + 1, player, text });
  if (ev) s.events.push(ev);
}

const who2 = (p: PlayerId) => (p === "you" ? "You" : "Rival");

function remove(list: string[], iid: string) {
  const i = list.indexOf(iid);
  if (i >= 0) list.splice(i, 1);
}

function drawCards(s: GameState, p: PlayerId, n: number) {
  const ps = s.players[p];
  const k = Math.min(n, ps.deck.length);
  ps.hand.push(...ps.deck.splice(0, k));
  return k;
}

function startTurn(s: GameState, p: PlayerId) {
  s.current = p;
  const ps = s.players[p];
  ps.turnCount += 1;
  ps.flags = { energyAttached: false, supporterPlayed: false, retreated: false, evolvedThisTurn: [] };
  s.phase = "draw";
  log(s, p, `${who2(p)} ${p === "you" ? "start" : "starts"} turn ${ps.turnCount}.`);
  if (ps.deck.length === 0) {
    s.outcome = { winner: other(p), reason: "deck-out" };
    s.phase = "over";
    log(s, p, `${who2(p)} can't draw a card, so ${who2(other(p))} ${other(p) === "you" ? "win" : "wins"}!`);
  }
}

function endTurn(s: GameState) {
  const p = s.current;
  log(s, p, `${who2(p)} ${p === "you" ? "end your" : "ends their"} turn. (Pokémon Checkup: nothing to do in this practice.)`, "ended-turn");
  startTurn(s, other(p));
}

function knockOut(s: GameState, victimIid: string) {
  const inst = s.cards[victimIid];
  const owner = s.players[inst.owner];
  const name = getCard(inst.cardId).name;
  owner.active = owner.active === victimIid ? null : owner.active;
  remove(owner.bench, victimIid);
  owner.discard.push(...inst.attached, ...inst.under, victimIid);
  inst.attached = [];
  inst.under = [];
  inst.damage = 0;
  log(s, inst.owner, `${name} is Knocked Out! It and its attached cards go to the discard pile.`, "knocked-out");
  const taker = other(inst.owner);
  s.pending = { kind: "take-prize", player: taker, remaining: Math.min(1, s.players[taker].prizes.length) };
}

/** After Prizes are taken: check for a winner, otherwise the Knocked Out player promotes or the turn ends. */
function afterPrizes(s: GameState) {
  const taker = s.pending?.player ?? s.current;
  s.pending = null;
  const loser = other(taker);
  if (s.players[taker].prizes.length === 0) {
    s.outcome = { winner: taker, reason: "prizes" };
    s.phase = "over";
    log(s, taker, `${who2(taker)} took the last Prize card and ${taker === "you" ? "win" : "wins"}!`);
    return;
  }
  if (!s.players[loser].active) {
    if (s.players[loser].bench.length === 0) {
      s.outcome = { winner: taker, reason: "no-pokemon" };
      s.phase = "over";
      log(s, taker, `${who2(loser)} ${loser === "you" ? "have" : "has"} no Pokémon left in play, so ${who2(taker)} ${taker === "you" ? "win" : "wins"}!`);
      return;
    }
    s.pending = { kind: "promote", player: loser };
    return;
  }
  endTurn(s);
}

export function applyAction(state: GameState, action: Action): { state: GameState; result: Validation } {
  const result = validateAction(state, action);
  if (!result.ok) return { state, result };
  const s = clone(state);
  const who = actor(s);
  const ps = s.players[who];

  switch (action.type) {
    case "draw": {
      drawCards(s, who, 1);
      s.phase = "main";
      log(s, who, `${who2(who)} ${who === "you" ? "draw" : "draws"} a card.`, "drew");
      break;
    }
    case "attach-energy": {
      remove(ps.hand, action.energy);
      s.cards[action.target].attached.push(action.energy);
      ps.flags.energyAttached = true;
      log(s, who, `${who2(who)} attached ${cardName(s, action.energy)} to ${cardName(s, action.target)}.`, "attached-energy");
      break;
    }
    case "play-basic": {
      remove(ps.hand, action.card);
      ps.bench.push(action.card);
      s.cards[action.card].enteredOnTurn = ps.turnCount;
      log(s, who, `${who2(who)} put ${cardName(s, action.card)} on the Bench.`, "played-basic");
      break;
    }
    case "evolve": {
      const target = s.cards[action.target];
      const evo = s.cards[action.card];
      remove(ps.hand, action.card);
      evo.damage = target.damage;
      evo.attached = target.attached;
      evo.under = [...target.under, action.target];
      evo.enteredOnTurn = ps.turnCount;
      target.attached = [];
      target.under = [];
      target.damage = 0;
      if (ps.active === action.target) ps.active = action.card;
      ps.bench = ps.bench.map((b) => (b === action.target ? action.card : b));
      ps.flags.evolvedThisTurn.push(action.card);
      log(s, who, `${getCard(target.cardId).name} evolved into ${getCard(evo.cardId).name}! It kept its Energy and damage.`, "evolved");
      break;
    }
    case "retreat": {
      const old = ps.active!;
      const inst = s.cards[old];
      inst.attached = inst.attached.filter((e) => !action.discard.includes(e));
      ps.discard.push(...action.discard);
      remove(ps.bench, action.newActive);
      ps.bench.push(old);
      ps.active = action.newActive;
      ps.flags.retreated = true;
      log(s, who, `${cardName(s, old)} retreated (discarding ${action.discard.length} Energy). ${cardName(s, action.newActive)} is now Active.`, "retreated");
      break;
    }
    case "play-trainer": {
      const def = getCard(s.cards[action.card].cardId);
      if (def.kind !== "trainer") break;
      remove(ps.hand, action.card);
      ps.discard.push(action.card);
      if (def.effect === "switch" && action.target && ps.active) {
        const old = ps.active;
        remove(ps.bench, action.target);
        ps.bench.push(old);
        ps.active = action.target;
        log(s, who, `${who2(who)} played ${def.name}. ${cardName(s, action.target)} switched in. No Energy was discarded.`, "switched");
      } else if (def.effect === "draw-2") {
        ps.flags.supporterPlayed = true;
        const n = drawCards(s, who, 2);
        log(s, who, `${who2(who)} played ${def.name} and drew ${n} card${n === 1 ? "" : "s"}.`, "played-supporter");
      }
      break;
    }
    case "attack": {
      const atkIid = ps.active!;
      const defIid = s.players[other(who)].active!;
      const atk = getPokemon(s.cards[atkIid].cardId).attacks[action.attackIndex];
      const dmg = attackDamage(s, atkIid, defIid, action.attackIndex);
      const def = s.cards[defIid];
      def.damage += dmg;
      s.attackHistory.push({ player: who, pokemon: getCard(s.cards[atkIid].cardId).name, attack: atk.name, damage: dmg });
      const hp = getPokemon(def.cardId).hp;
      log(s, who, `${cardName(s, atkIid)} used ${atk.name} for ${dmg} damage. That's ${dmg / 10} damage counter${dmg === 10 ? "" : "s"} on ${cardName(s, defIid)}.`, "attacked");
      if (def.damage >= hp) knockOut(s, defIid);
      else endTurn(s);
      break;
    }
    case "take-prize": {
      remove(ps.prizes, action.prize);
      ps.hand.push(action.prize);
      log(s, who, `${who2(who)} took a Prize card into ${who === "you" ? "your" : "their"} own hand. ${ps.prizes.length} left.`, "took-prize");
      const pend = s.pending;
      if (pend && pend.kind === "take-prize" && pend.remaining > 1) {
        s.pending = { ...pend, remaining: pend.remaining - 1 };
      } else {
        afterPrizes(s);
      }
      break;
    }
    case "promote": {
      remove(ps.bench, action.card);
      ps.active = action.card;
      s.pending = null;
      log(s, who, `${cardName(s, action.card)} moved into the Active Spot.`, "promoted");
      // The Knock Out happened during the other player's attack, so their turn ends now.
      if (s.current !== who) endTurn(s);
      break;
    }
    case "end-turn": {
      endTurn(s);
      break;
    }
  }
  return { state: s, result };
}

/** Every legal action for whoever must act. Used for hints, tests and the scripted rival. */
export function getLegalActions(state: GameState): Action[] {
  if (state.outcome) return [];
  const who = actor(state);
  const ps = state.players[who];
  const candidates: Action[] = [];
  if (state.pending) {
    if (state.pending.kind === "take-prize") ps.prizes.forEach((prize) => candidates.push({ type: "take-prize", prize }));
    else ps.bench.forEach((card) => candidates.push({ type: "promote", card }));
  } else if (state.phase === "draw") {
    candidates.push({ type: "draw" });
  } else {
    const mine = inPlay(ps);
    for (const h of ps.hand) {
      const def = getCard(state.cards[h].cardId);
      if (def.kind === "energy") mine.forEach((t) => candidates.push({ type: "attach-energy", energy: h, target: t }));
      if (def.kind === "pokemon" && def.stage === "basic") candidates.push({ type: "play-basic", card: h });
      if (def.kind === "pokemon" && def.stage !== "basic") mine.forEach((t) => candidates.push({ type: "evolve", card: h, target: t }));
      if (def.kind === "trainer") {
        if (def.effect === "switch") ps.bench.forEach((t) => candidates.push({ type: "play-trainer", card: h, target: t }));
        else candidates.push({ type: "play-trainer", card: h });
      }
    }
    if (ps.active) {
      const act = state.cards[ps.active];
      const cost = getPokemon(act.cardId).retreatCost;
      ps.bench.forEach((b) => candidates.push({ type: "retreat", newActive: b, discard: act.attached.slice(0, cost) }));
      getPokemon(act.cardId).attacks.forEach((_, i) => candidates.push({ type: "attack", attackIndex: i }));
    }
    candidates.push({ type: "end-turn" });
  }
  return candidates.filter((a) => validateAction(state, a).ok);
}

/**
 * The scripted rival: a simple, predictable policy that only uses legal actions.
 * Order: answer pending choice, draw, attach first Energy to Active, attack with the strongest usable attack, else end turn.
 */
export function rivalNextAction(state: GameState): Action | null {
  if (state.outcome || actor(state) !== "rival") return null;
  const legal = getLegalActions(state);
  const pick = (t: Action["type"]) => legal.filter((a) => a.type === t);
  const ps = state.players.rival;
  return (
    pick("promote")[0] ??
    pick("take-prize")[0] ??
    pick("draw")[0] ??
    pick("attach-energy").find((a) => a.type === "attach-energy" && a.target === ps.active) ??
    pick("attack").at(-1) ??
    pick("end-turn")[0] ??
    null
  );
}

export type InstanceSpec = { cardId: string; damage?: number; attached?: string[]; enteredOnTurn?: number };

/** Build an instance map with readable ids, for scenario authors and tests. */
export function makeInstance(owner: PlayerId, iid: string, spec: InstanceSpec): CardInstance {
  return { iid, cardId: spec.cardId, owner, damage: spec.damage ?? 0, attached: spec.attached ?? [], under: [], enteredOnTurn: spec.enteredOnTurn ?? 0 };
}
