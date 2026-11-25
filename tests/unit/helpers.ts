import { applyAction, actor, rivalNextAction } from "@/lib/game/engine";
import type { Action, GameState } from "@/lib/game/types";

/** Apply one of your actions, expecting it to be legal. */
export function act(s: GameState, a: Action): GameState {
  const r = applyAction(s, a);
  if (!r.result.ok) throw new Error(`Expected legal ${a.type}, got ${r.result.reason}: ${r.result.message}`);
  return r.state;
}

/** Let the scripted rival act until it is your move (or the game ends). */
export function runRival(s: GameState, limit = 30): GameState {
  let cur = s;
  for (let i = 0; i < limit && !cur.outcome && actor(cur) === "rival"; i++) {
    const a = rivalNextAction(cur);
    if (!a) throw new Error("Rival had no legal action");
    cur = act(cur, a);
  }
  return cur;
}

export function play(s: GameState, actions: Action[]): GameState {
  return actions.reduce((cur, a) => runRival(act(runRival(cur), a)), s);
}
