import { describe, expect, it } from "vitest";
import {
  completeLesson,
  defaultStore,
  type ProgressStore,
  markCheckComplete,
  parseStore,
  recordingProfiles,
  resetProfile,
  restartLesson,
  SCHEMA_VERSION,
  setCheckpoint,
} from "@/lib/progress/store";
import { adjustPrizes, chooseFirst, flipCoin, initialTabletop, isFirstPlayersFirstTurn, nextTurn, parseTabletop, toggleDone, undo } from "@/lib/tabletop";
import { searchGlossary } from "@/content/glossary";

describe("Progress store", () => {
  it("records only the selected profile outside Learn Together", () => {
    let s = defaultStore();
    s = { ...s, selectedProfile: "parent", readingMode: "junior" };
    s = markCheckComplete(s, "l01", "l01-c1");
    expect(s.profiles.parent.lessons.l01.completedCheckIds).toEqual(["l01-c1"]);
    expect(s.profiles.junior.lessons.l01).toBeUndefined();
  });

  it("reading mode does not change whose progress is saved", () => {
    const s = { ...defaultStore(), selectedProfile: "junior" as const, readingMode: "parent" as const };
    expect(recordingProfiles(s)).toEqual(["junior"]);
  });

  it("Learn Together records nobody until participants are chosen, then only them", () => {
    let s: ProgressStore = { ...defaultStore(), readingMode: "together" };
    expect(recordingProfiles(s)).toEqual([]);
    s = markCheckComplete(s, "l01", "c");
    expect(s.profiles.parent.lessons.l01).toBeUndefined();
    expect(s.profiles.junior.lessons.l01).toBeUndefined();
    s = { ...s, sessionParticipants: ["parent", "junior"] };
    s = completeLesson(s, "l01", "badge", "2026-11-25T00:00:00Z");
    expect(s.profiles.parent.lessons.l01.completedAt).toBeDefined();
    expect(s.profiles.junior.lessons.l01.completedAt).toBeDefined();
  });

  it("awards a badge once and keeps the first completion date on replay", () => {
    let s = completeLesson(defaultStore(), "l01", "b1", "2026-01-01T00:00:00Z");
    s = restartLesson(s, "l01");
    s = completeLesson(s, "l01", "b1", "2026-02-02T00:00:00Z");
    expect(s.profiles.junior.badges).toEqual(["b1"]);
    expect(s.profiles.junior.lessons.l01.completedAt).toBe("2026-01-01T00:00:00Z");
  });

  it("resets one profile without touching the other or preferences", () => {
    let s: ProgressStore = { ...defaultStore(), preferences: { readAloud: true, reduceMotion: true, theme: "dark" } };
    s = completeLesson(s, "l01", "b", "x");
    s = completeLesson({ ...s, selectedProfile: "parent" }, "l02", "b2", "x");
    s = resetProfile(s, "junior");
    expect(s.profiles.junior.lessons).toEqual({});
    expect(s.profiles.parent.lessons.l02.completedAt).toBe("x");
    expect(s.preferences.readAloud).toBe(true);
  });

  it("survives a refresh round trip", () => {
    const s = setCheckpoint(defaultStore(), "l03", "l03-c1");
    const back = parseStore(JSON.stringify(s));
    expect(back.status).toBe("ok");
    expect(back.store).toEqual(s);
  });

  it("handles corrupted, malformed, and future-version data without crashing", () => {
    expect(parseStore("{not json").status).toBe("corrupt");
    expect(parseStore("[]").status).toBe("corrupt");
    expect(parseStore(JSON.stringify({ schemaVersion: SCHEMA_VERSION + 1 })).status).toBe("unknown-version");
    const repaired = parseStore(JSON.stringify({ schemaVersion: 1, selectedProfile: "hacker", profiles: { junior: { lessons: { l01: 5 } } } }));
    expect(repaired.status).toBe("repaired");
    expect(repaired.store.selectedProfile).toBe("junior");
    expect(repaired.store.profiles.junior.lessons).toEqual({});
  });
});

describe("Tabletop helper", () => {
  it("starts with 6 remaining Prizes each and never goes below 0", () => {
    let s = initialTabletop();
    expect(s.prizes).toEqual({ a: 6, b: 6 });
    for (let i = 0; i < 8; i++) s = adjustPrizes(s, "a", -1);
    expect(s.prizes.a).toBe(0);
    expect(adjustPrizes(initialTabletop(), "b", 1).prizes.b).toBe(6);
  });

  it("resets per-turn reminders on a confirmed turn change and tracks the first player's first turn", () => {
    let s = chooseFirst(initialTabletop(), "b");
    expect(s.current).toBe("b");
    expect(isFirstPlayersFirstTurn(s)).toBe(true);
    s = toggleDone(s, "energy");
    expect(s.done.energy).toBe(true);
    s = nextTurn(s);
    expect(s.current).toBe("a");
    expect(s.done.energy).toBe(false);
    expect(isFirstPlayersFirstTurn(s)).toBe(false);
  });

  it("undo restores the previous counters but keeps the coin result", () => {
    let s = flipCoin(initialTabletop(), () => 0.1);
    s = adjustPrizes(s, "a", -1);
    s = undo(s);
    expect(s.prizes.a).toBe(6);
    expect(s.coin).toBe("heads");
    expect(flipCoin(s, () => 0.9).coin).toBe("tails");
  });

  it("parses stored data defensively", () => {
    expect(parseTabletop("oops").prizes.a).toBe(6);
    expect(parseTabletop(JSON.stringify({ version: 1, prizes: { a: -4, b: 99 } })).prizes).toEqual({ a: 0, b: 6 });
  });
});

describe("Glossary search", () => {
  it("finds terms by name, alias and accent-free spelling", () => {
    expect(searchGlossary("retreat").some((g) => g.id === "retreat")).toBe(true);
    expect(searchGlossary("pokemon ex").some((g) => g.id === "pokemon-ex")).toBe(true);
    expect(searchGlossary("poisoned").some((g) => g.id === "special-conditions")).toBe(true);
    expect(searchGlossary("zzzz")).toEqual([]);
  });
});
