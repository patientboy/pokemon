import { describe, expect, it } from "vitest";
import { applyAction, attackDamage, canPayCost, getLegalActions, makeInstance, validateAction } from "@/lib/game/engine";
import { SCENARIOS } from "@/content/scenarios";
import type { GameState } from "@/lib/game/types";
import { act, play, runRival } from "./helpers";

const fresh = (id: keyof typeof SCENARIOS) => SCENARIOS[id].build();
const reasonOf = (s: GameState, a: Parameters<typeof validateAction>[1]) => {
  const v = validateAction(s, a);
  return v.ok ? "ok" : v.reason;
};

describe("Energy costs (rulebook p. 6, 13)", () => {
  it("typed symbols need matching Energy", () => {
    expect(canPayCost(["lightning"], ["lightning"])).toBe(true);
    expect(canPayCost(["lightning"], ["grass"])).toBe(false);
  });
  it("Colorless accepts any type", () => {
    expect(canPayCost(["lightning", "colorless"], ["lightning", "grass"])).toBe(true);
    expect(canPayCost(["colorless", "colorless"], ["water", "fire"])).toBe(true);
  });
  it("a typed symbol cannot be paid by Energy already used for another symbol", () => {
    expect(canPayCost(["lightning", "lightning"], ["lightning", "grass"])).toBe(false);
    expect(canPayCost(["lightning", "colorless"], ["lightning"])).toBe(false);
  });
});

describe("Turn structure", () => {
  it("must draw before doing anything else (p. 9–10)", () => {
    const s = fresh("attach-attack");
    expect(reasonOf(s, { type: "attach-energy", energy: "y-grass", target: "y-sparkit" })).toBe("must-draw-first");
    const after = act(s, { type: "draw" });
    expect(after.players.you.hand).toHaveLength(3);
    expect(reasonOf(after, { type: "draw" })).toBe("already-drew");
  });

  it("allows only one Energy attachment per turn and resets next turn (p. 11)", () => {
    let s = act(fresh("attach-attack"), { type: "draw" });
    s = act(s, { type: "attach-energy", energy: "y-grass", target: "y-sparkit" });
    expect(reasonOf(s, { type: "attach-energy", energy: "y-lightning", target: "y-sparkit" })).toBe("energy-already-attached");
    s = runRival(act(s, { type: "end-turn" }));
    s = act(s, { type: "draw" });
    expect(reasonOf(s, { type: "attach-energy", energy: "y-lightning", target: "y-sparkit" })).toBe("ok");
  });

  it("tracks each player's own first turn: the first player cannot attack or play a Supporter on turn 1 (p. 12–13)", () => {
    const base = fresh("evolve-retreat");
    // Rewind to the first player's first turn.
    const s: GameState = structuredClone(base);
    s.players.you.turnCount = 1;
    s.phase = "main";
    s.cards["y-pep"] = makeInstance("you", "y-pep", { cardId: "pep-talk" });
    s.players.you.hand.push("y-pep");
    expect(reasonOf(s, { type: "attack", attackIndex: 0 })).toBe("first-turn-no-attack");
    expect(reasonOf(s, { type: "play-trainer", card: "y-pep" })).toBe("first-turn-no-supporter");
    // The second player's first turn has no such limit.
    const second = act(fresh("attach-attack"), { type: "draw" });
    expect(second.players.you.turnCount).toBe(1);
    expect(reasonOf(second, { type: "attack", attackIndex: 0 })).toBe("ok");
  });

  it("only one Supporter per turn (p. 12)", () => {
    let s = act(fresh("knockout-prize"), { type: "draw" });
    ["y-pep-1", "y-pep-2"].forEach((iid) => {
      s.cards[iid] = makeInstance("you", iid, { cardId: "pep-talk" });
      s.players.you.hand.push(iid);
    });
    s = act(s, { type: "play-trainer", card: "y-pep-1" });
    expect(reasonOf(s, { type: "play-trainer", card: "y-pep-2" })).toBe("supporter-already-played");
  });

  it("attacking ends the turn and attached Energy stays (p. 13)", () => {
    let s = act(fresh("attach-attack"), { type: "draw" });
    s = act(s, { type: "attach-energy", energy: "y-grass", target: "y-sparkit" });
    s = act(s, { type: "attack", attackIndex: 1 });
    expect(s.current).toBe("rival");
    expect(s.cards["y-sparkit"].attached).toHaveLength(2);
    expect(s.cards["r-pebblet"].damage).toBe(40);
  });

  it("blocks attacks without enough Energy and explains the cost", () => {
    const s = act(fresh("attach-attack"), { type: "draw" });
    const v = validateAction(s, { type: "attack", attackIndex: 1 });
    expect(v.ok).toBe(false);
    if (!v.ok) expect(v.message).toMatch(/1 Lightning and 1 Colorless/);
  });

  it("illegal actions never change state", () => {
    const s = fresh("attach-attack");
    const r = applyAction(s, { type: "attack", attackIndex: 1 });
    expect(r.result.ok).toBe(false);
    expect(r.state).toBe(s);
  });
});

describe("Evolution (p. 11)", () => {
  it("cannot evolve a Pokémon put into play this turn", () => {
    let s = fresh("lesson-evolve");
    s = act(s, { type: "play-basic", card: "y-sparkit-2" });
    expect(reasonOf(s, { type: "evolve", card: "y-voltail", target: "y-sparkit-2" })).toBe("evolve-new-pokemon");
  });
  it("requires the matching “Evolves from” name", () => {
    expect(reasonOf(fresh("lesson-evolve"), { type: "evolve", card: "y-voltail", target: "y-leaflet" })).toBe("evolve-name-mismatch");
  });
  it("nobody evolves on their own first turn", () => {
    const s = structuredClone(fresh("lesson-evolve"));
    s.players.you.turnCount = 1;
    expect(reasonOf(s, { type: "evolve", card: "y-voltail", target: "y-sparkit" })).toBe("evolve-first-turn");
  });
  it("keeps attached Energy and damage (damage is conserved)", () => {
    const s0 = structuredClone(fresh("lesson-evolve"));
    s0.cards["y-sparkit"].damage = 20;
    const s = act(s0, { type: "evolve", card: "y-voltail", target: "y-sparkit" });
    expect(s.players.you.bench).toContain("y-voltail");
    expect(s.cards["y-voltail"].damage).toBe(20);
    expect(s.cards["y-voltail"].attached).toEqual(["y-att-lightning-1"]);
    expect(s.cards["y-voltail"].under).toEqual(["y-sparkit"]);
  });
});

describe("Retreat and switching (p. 12)", () => {
  it("retreat discards exactly the Retreat Cost and keeps damage", () => {
    const s0 = fresh("lesson-retreat");
    expect(reasonOf(s0, { type: "retreat", newActive: "y-sparkit", discard: [] })).toBe("retreat-cost-wrong");
    const s = act(s0, { type: "retreat", newActive: "y-sparkit", discard: ["y-att-grass-1"] });
    expect(s.players.you.active).toBe("y-sparkit");
    expect(s.players.you.discard).toContain("y-att-grass-1");
    expect(s.cards["y-leaflet"].damage).toBe(30);
    expect(reasonOf(s, { type: "retreat", newActive: "y-leaflet", discard: ["y-att-lightning-1"] })).toBe("already-retreated");
  });
  it("can still attack after retreating", () => {
    let s = act(fresh("lesson-retreat"), { type: "retreat", newActive: "y-sparkit", discard: ["y-att-grass-1"] });
    expect(reasonOf(s, { type: "attack", attackIndex: 0 })).toBe("ok");
    s = act(s, { type: "attack", attackIndex: 0 });
    expect(s.attackHistory.at(-1)?.attack).toBe("Zap");
  });
  it("a switching Item moves Pokémon without discarding Energy and is not a retreat", () => {
    const s = act(fresh("lesson-retreat"), { type: "play-trainer", card: "y-whistle", target: "y-sparkit" });
    expect(s.players.you.active).toBe("y-sparkit");
    expect(s.cards["y-leaflet"].attached).toEqual(["y-att-grass-1"]);
    expect(s.players.you.flags.retreated).toBe(false);
  });
});

describe("Damage, Knock Out and Prizes (p. 14)", () => {
  it("Weakness doubles damage to the Active Pokémon", () => {
    const s = structuredClone(fresh("attach-attack"));
    s.cards["r-pebblet"] = makeInstance("rival", "r-pebblet", { cardId: "bubbit" });
    expect(attackDamage(s, "y-sparkit", "r-pebblet", 1)).toBe(80);
  });
  it("a Knock Out gives the attacker one of their own Prizes, into their own hand", () => {
    let s = act(fresh("knockout-prize"), { type: "draw" });
    s = act(s, { type: "attack", attackIndex: 1 });
    expect(s.players.rival.discard).toContain("r-leaflet");
    expect(s.pending).toEqual({ kind: "take-prize", player: "you", remaining: 1 });
    expect(reasonOf(s, { type: "take-prize", prize: "r-prize-1" })).toBe("not-a-prize");
    s = act(s, { type: "take-prize", prize: "y-prize-1" });
    expect(s.players.you.hand).toContain("y-prize-1");
    expect(s.players.you.prizes).toHaveLength(1);
    expect(s.pending).toEqual({ kind: "promote", player: "rival" });
  });
  it("taking your last Prize wins", () => {
    const s = play(fresh("final-walkthrough"), SCENARIOS["final-walkthrough"].solution);
    expect(s.outcome).toEqual({ winner: "you", reason: "prizes" });
  });
  it("Knocking Out the last Pokémon in play wins", () => {
    let s = structuredClone(act(fresh("knockout-prize"), { type: "draw" }));
    s.players.rival.bench = [];
    s = act(s, { type: "attack", attackIndex: 1 });
    s = act(s, { type: "take-prize", prize: "y-prize-1" });
    expect(s.outcome).toEqual({ winner: "you", reason: "no-pokemon" });
  });
  it("a player who cannot draw at the start of their turn loses", () => {
    let s = structuredClone(act(fresh("attach-attack"), { type: "draw" }));
    s.players.rival.deck = [];
    s = act(s, { type: "end-turn" });
    expect(s.outcome).toEqual({ winner: "you", reason: "deck-out" });
    expect(getLegalActions(s)).toEqual([]);
  });
});

describe("Every scenario", () => {
  for (const sc of Object.values(SCENARIOS)) {
    it(`${sc.id}: has a legal path to completion`, () => {
      const s = play(sc.build(), sc.solution);
      expect(sc.isComplete(s)).toBe(true);
    });
    it(`${sc.id}: explains a common illegal action (${sc.illegalExample.reason})`, () => {
      const s = play(sc.build(), sc.illegalExample.setup);
      const v = validateAction(s, sc.illegalExample.action);
      expect(v.ok).toBe(false);
      if (!v.ok) {
        expect(v.reason).toBe(sc.illegalExample.reason);
        expect(v.message.length).toBeGreaterThan(10);
      }
    });
    it(`${sc.id}: lists reductions and rule references`, () => {
      expect(sc.reduced.length).toBeGreaterThan(0);
      expect(sc.ruleRefs.length).toBeGreaterThan(0);
      expect(sc.isComplete(sc.build())).toBe(false);
    });
    it(`${sc.id}: the scripted rival only ever takes legal actions for several turns`, () => {
      let s = sc.build();
      for (let i = 0; i < 6 && !s.outcome; i++) {
        s = runRival(s);
        if (s.outcome) break;
        const legal = getLegalActions(s);
        const next = legal.find((a) => a.type === "draw") ?? legal.find((a) => a.type === "take-prize") ?? legal.find((a) => a.type === "promote") ?? legal.find((a) => a.type === "end-turn");
        if (!next) break;
        s = act(s, next);
      }
      expect(s.log.length).toBeGreaterThan(0);
    });
  }
});
