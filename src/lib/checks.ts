import type { ChooseCheck, IdentifyCheck, LessonCheck, SequenceCheck, SortCheck } from "@/content/types";

/** Pure answer checking for lesson checks. UI and tests share these. */

export function isChooseCorrect(c: ChooseCheck, optionId: string): boolean {
  return c.correctId === optionId;
}

/** Item ids placed in the wrong bin. Unplaced items are not counted as wrong. */
export function wrongSortItems(c: SortCheck, placement: Record<string, string | undefined>): string[] {
  return c.items.filter((i) => placement[i.id] !== undefined && placement[i.id] !== c.answer[i.id]).map((i) => i.id);
}

export function isSortComplete(c: SortCheck, placement: Record<string, string | undefined>): boolean {
  return c.items.every((i) => placement[i.id] === c.answer[i.id]);
}

/** Index of the first wrong position, or -1 if every placed step is correct so far. */
export function firstSequenceError(c: SequenceCheck, order: string[]): number {
  return order.findIndex((id, i) => c.answer[i] !== id);
}

export function isSequenceComplete(c: SequenceCheck, order: string[]): boolean {
  return order.length === c.answer.length && firstSequenceError(c, order) === -1;
}

export function identifyKey(t: IdentifyCheck["targets"][number]): string {
  return t.attackIndex === undefined ? t.region : `${t.region}:${t.attackIndex}`;
}

export function isVisualCheck(c: LessonCheck): boolean {
  return c.kind === "sort" || c.kind === "identify" || c.kind === "board-action" || (c.kind === "choose" && (!!c.cardIds?.length || c.options.some((o) => o.cardIds?.length)));
}
