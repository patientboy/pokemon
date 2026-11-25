import { describe, expect, it } from "vitest";
import { LESSONS } from "@/content/lessons";
import { GLOSSARY } from "@/content/glossary";
import { CARDS, getPokemon } from "@/content/cards";
import { RULES } from "@/content/rules";
import { SCENARIOS } from "@/content/scenarios";
import { SOURCES } from "@/content/sources";
import { isVisualCheck } from "@/lib/checks";
import type { RuleRef } from "@/content/types";

const allRefs: RuleRef[] = [
  ...LESSONS.flatMap((l) => [...l.ruleRefs, ...l.parentNotes.flatMap((n) => n.ruleRefs)]),
  ...GLOSSARY.flatMap((g) => g.ruleRefs),
  ...Object.values(SCENARIOS).flatMap((s) => s.ruleRefs),
];

describe("Curriculum contract", () => {
  it("has exactly ten lessons in order with unique ids and slugs", () => {
    expect(LESSONS).toHaveLength(10);
    expect(LESSONS.map((l) => l.order)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(new Set(LESSONS.map((l) => l.id)).size).toBe(10);
    expect(new Set(LESSONS.map((l) => l.slug)).size).toBe(10);
  });

  it("uses globally unique step, note and check ids (progress depends on them)", () => {
    const ids = LESSONS.flatMap((l) => [...l.juniorSteps.map((s) => s.id), ...l.parentNotes.map((n) => n.id), ...l.checks.map((c) => c.id)]);
    expect(new Set(ids).size).toBe(ids.length);
  });

  for (const l of LESSONS) {
    describe(`${l.order}. ${l.title}`, () => {
      it("has a goal, teaching steps, recap, rule refs and a badge", () => {
        expect(l.goal.length).toBeGreaterThan(5);
        expect(l.juniorSteps.length).toBeGreaterThan(0);
        expect(l.recap.length).toBeGreaterThan(0);
        expect(l.ruleRefs.length).toBeGreaterThan(0);
        expect(l.badge.label.length).toBeGreaterThan(0);
      });
      it("has at least two checks, one of them a card or board interaction", () => {
        expect(l.checks.length).toBeGreaterThanOrEqual(2);
        expect(l.checks.some(isVisualCheck)).toBe(true);
      });
      it("has hints, explanations and valid answers for every check", () => {
        for (const c of l.checks) {
          expect(c.hint.length, c.id).toBeGreaterThan(5);
          expect(c.explain.length, c.id).toBeGreaterThan(5);
          if (c.kind === "choose") {
            expect(c.options.map((o) => o.id)).toContain(c.correctId);
            c.options.forEach((o) => expect(o.feedback.length).toBeGreaterThan(0));
          }
          if (c.kind === "sort") {
            const bins = new Set(c.bins.map((b) => b.id));
            c.items.forEach((i) => expect(bins.has(c.answer[i.id]), `${c.id}/${i.id}`).toBe(true));
          }
          if (c.kind === "sequence") expect([...c.answer].sort()).toEqual(c.items.map((i) => i.id).sort());
          if (c.kind === "identify") {
            const card = getPokemon(c.cardId);
            c.targets.forEach((t) => {
              if (t.attackIndex !== undefined) expect(card.attacks[t.attackIndex]).toBeDefined();
            });
          }
          if (c.kind === "board-action") expect(SCENARIOS[c.scenarioId]).toBeDefined();
        }
      });
      it("only references teaching cards that exist", () => {
        const ids = [
          ...l.juniorSteps.flatMap((s) => (s.kind === "cards" ? s.cardIds : [])),
          ...l.checks.flatMap((c) => (c.kind === "choose" ? [...(c.cardIds ?? []), ...c.options.flatMap((o) => o.cardIds ?? [])] : c.kind === "sort" ? c.items.flatMap((i) => (i.cardId ? [i.cardId] : [])) : c.kind === "identify" ? [c.cardId] : [])),
        ];
        ids.forEach((id) => expect(CARDS[id], id).toBeDefined());
      });
      it("labels reduced practice boards when the lesson uses one", () => {
        if (l.checks.some((c) => c.kind === "board-action")) expect(l.reducedScenarioNote).toMatch(/practice/i);
      });
    });
  }
});

describe("Rule references", () => {
  it("point at known rules and sources with a verification date", () => {
    for (const r of allRefs) {
      expect(RULES[r.ruleId], r.ruleId).toBeDefined();
      expect(SOURCES[r.sourceId]).toBeDefined();
      expect(r.verifiedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
});

describe("Glossary", () => {
  it("has at least 20 unique terms with Junior and Parent text and a source", () => {
    expect(GLOSSARY.length).toBeGreaterThanOrEqual(20);
    expect(new Set(GLOSSARY.map((g) => g.id)).size).toBe(GLOSSARY.length);
    for (const g of GLOSSARY) {
      expect(g.junior.length).toBeGreaterThan(5);
      expect(g.parent.length).toBeGreaterThan(5);
      expect(g.ruleRefs.length).toBeGreaterThan(0);
      if (g.lessonSlug) expect(LESSONS.some((l) => l.slug === g.lessonSlug)).toBe(true);
    }
  });
});
