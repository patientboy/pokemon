/**
 * Pure state for the "play with real cards" helper. It is a set of manual
 * reminders and counters, not a referee: it never decides a winner.
 */

export type Seat = "a" | "b";
export type Coin = "heads" | "tails";

export const REGULAR_PRIZES = 6;
export const TABLETOP_KEY = "pokemon-together.tabletop";

export type Reminders = { energy: boolean; supporter: boolean; retreat: boolean };

type Snapshot = Omit<TabletopState, "history" | "coin" | "version">;

export type TabletopState = {
  version: 1;
  current: Seat;
  /** Who went first, once chosen. */
  firstPlayer: Seat | null;
  /** Game turn number: 1 is the first player's first turn, 2 the second player's first turn. */
  turn: number;
  prizes: Record<Seat, number>;
  /** true = already done this turn. */
  done: Reminders;
  coin: Coin | null;
  history: Snapshot[];
};

export const SEAT_LABELS: Record<Seat, string> = { a: "Player 1", b: "Player 2" };

export function initialTabletop(): TabletopState {
  return {
    version: 1,
    current: "a",
    firstPlayer: null,
    turn: 1,
    prizes: { a: REGULAR_PRIZES, b: REGULAR_PRIZES },
    done: { energy: false, supporter: false, retreat: false },
    coin: null,
    history: [],
  };
}

const snap = (s: TabletopState): Snapshot => ({ current: s.current, firstPlayer: s.firstPlayer, turn: s.turn, prizes: { ...s.prizes }, done: { ...s.done } });

function withHistory(s: TabletopState, next: Omit<TabletopState, "history">): TabletopState {
  return { ...next, history: [...s.history, snap(s)].slice(-50) };
}

export function chooseFirst(s: TabletopState, seat: Seat): TabletopState {
  return withHistory(s, { ...s, firstPlayer: seat, current: seat, turn: 1, done: { energy: false, supporter: false, retreat: false } });
}

/** Call only after the players confirm the turn is over. Resets the per-turn reminders. */
export function nextTurn(s: TabletopState): TabletopState {
  return withHistory(s, { ...s, current: s.current === "a" ? "b" : "a", turn: s.turn + 1, done: { energy: false, supporter: false, retreat: false } });
}

export function toggleDone(s: TabletopState, key: keyof Reminders): TabletopState {
  return withHistory(s, { ...s, done: { ...s.done, [key]: !s.done[key] } });
}

/** Change a remaining-Prize counter. Never below 0 or above the regular 6. */
export function adjustPrizes(s: TabletopState, seat: Seat, delta: number): TabletopState {
  const v = Math.min(REGULAR_PRIZES, Math.max(0, s.prizes[seat] + delta));
  if (v === s.prizes[seat]) return s;
  return withHistory(s, { ...s, prizes: { ...s.prizes, [seat]: v } });
}

export function undo(s: TabletopState): TabletopState {
  const prev = s.history.at(-1);
  if (!prev) return s;
  return { ...s, ...prev, history: s.history.slice(0, -1) };
}

/** The coin result stays until the next explicit flip. `random` returns a number in [0, 1). */
export function flipCoin(s: TabletopState, random: () => number): TabletopState {
  return { ...s, coin: random() < 0.5 ? "heads" : "tails" };
}

/** A fair coin using the browser's crypto random source. Call only from an event handler. */
export function cryptoRandom(): number {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  return a[0] / 2 ** 32;
}

export function isFirstPlayersFirstTurn(s: TabletopState): boolean {
  return s.firstPlayer !== null && s.turn === 1;
}

/** Turn 1 and 2 are each player's first turn. */
export function isOwnFirstTurn(s: TabletopState): boolean {
  return s.firstPlayer !== null && s.turn <= 2;
}

export function parseTabletop(raw: string | null): TabletopState {
  if (!raw) return initialTabletop();
  try {
    const d = JSON.parse(raw) as Partial<TabletopState>;
    if (d.version !== 1) return initialTabletop();
    const seat = (v: unknown): v is Seat => v === "a" || v === "b";
    const n = (v: unknown, f: number) => (typeof v === "number" && Number.isFinite(v) ? Math.min(REGULAR_PRIZES, Math.max(0, Math.round(v))) : f);
    return {
      version: 1,
      current: seat(d.current) ? d.current : "a",
      firstPlayer: seat(d.firstPlayer) ? d.firstPlayer : null,
      turn: typeof d.turn === "number" && d.turn >= 1 ? Math.floor(d.turn) : 1,
      prizes: { a: n(d.prizes?.a, REGULAR_PRIZES), b: n(d.prizes?.b, REGULAR_PRIZES) },
      done: { energy: !!d.done?.energy, supporter: !!d.done?.supporter, retreat: !!d.done?.retreat },
      coin: d.coin === "heads" || d.coin === "tails" ? d.coin : null,
      history: Array.isArray(d.history) ? d.history.slice(-50) : [],
    };
  } catch {
    return initialTabletop();
  }
}
