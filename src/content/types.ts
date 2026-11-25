/**
 * Shared content contracts. Lessons, glossary, scenarios, UI, narration and
 * progress all depend on these types. Stable ids must not change when copy
 * is edited, because saved progress refers to them.
 */
import type { RuleId } from "./rules";
import type { SourceId } from "./sources";
import type { ScenarioId } from "@/lib/game/types";

export type ProfileId = "parent" | "junior";
export type ReadingMode = "junior" | "parent" | "together";

export type RuleRef = {
  ruleId: RuleId;
  sourceId: SourceId;
  section: string;
  verifiedOn: string;
};

/** Text that has a short Junior version and an optional fuller Parent version. */
export type DualText = { junior: string; parent?: string };

export type DiagramId = "card-types" | "pokemon-card" | "play-area" | "setup" | "turn" | "energy" | "damage" | "evolution" | "trainers" | "win";

export type TeachingStep =
  | { kind: "text"; id: string; text: DualText }
  | { kind: "cards"; id: string; text: DualText; cardIds: string[] }
  | { kind: "diagram"; id: string; text: DualText; diagram: DiagramId };

export type TeachingNote = {
  id: string;
  title: string;
  body: string;
  /** A question for the parent to ask together. */
  askTogether?: string;
  ruleRefs: RuleRef[];
};

type CheckBase = {
  id: string;
  prompt: DualText;
  hint: string;
  /** Explanation shown after a correct answer. */
  explain: string;
};

export type ChooseOption = { id: string; label: string; feedback: string; cardIds?: string[] };

export type ChooseCheck = CheckBase & {
  kind: "choose";
  options: ChooseOption[];
  correctId: string;
  /** Cards shown above the question, for visual questions. */
  cardIds?: string[];
};

export type SortItem = { id: string; label: string; cardId?: string };
export type SortBin = { id: string; label: string; description?: string };

export type SortCheck = CheckBase & {
  kind: "sort";
  layout: "bins" | "play-area";
  items: SortItem[];
  bins: SortBin[];
  answer: Record<string, string>;
};

export type CardRegion = "name" | "hp" | "type" | "stage" | "evolves-from" | "attack-cost" | "attack-damage" | "attack-name" | "weakness" | "resistance" | "retreat";

export type IdentifyCheck = CheckBase & {
  kind: "identify";
  cardId: string;
  /** Asked one at a time, in order. */
  targets: { region: CardRegion; ask: string; attackIndex?: number }[];
};

export type SequenceCheck = CheckBase & {
  kind: "sequence";
  items: { id: string; label: string }[];
  /** Correct order of item ids. */
  answer: string[];
};

export type BoardActionCheck = CheckBase & {
  kind: "board-action";
  scenarioId: ScenarioId;
};

export type LessonCheck = ChooseCheck | SortCheck | IdentifyCheck | SequenceCheck | BoardActionCheck;
export type CheckKind = LessonCheck["kind"];

export type Lesson = {
  id: string;
  slug: string;
  order: number;
  title: string;
  goal: string;
  estimatedMinutes: number;
  juniorSteps: TeachingStep[];
  parentNotes: TeachingNote[];
  checks: LessonCheck[];
  recap: string[];
  ruleRefs: RuleRef[];
  badge: { id: string; label: string };
  /** Shown on lessons that use a practice scenario. */
  reducedScenarioNote?: string;
};

export type GlossaryTerm = {
  id: string;
  term: string;
  junior: string;
  parent: string;
  lessonSlug?: string;
  diagram?: DiagramId;
  ruleRefs: RuleRef[];
  aliases?: string[];
};
