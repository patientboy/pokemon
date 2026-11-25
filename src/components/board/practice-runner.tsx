"use client";

import { useCallback } from "react";
import { useProgress } from "@/lib/progress/provider";
import { completeScenario } from "@/lib/progress/store";
import { PracticeBoard } from "./practice-board";

export function PracticeRunner({ scenarioId }: { scenarioId: string }) {
  const { update } = useProgress();
  const onComplete = useCallback(() => update((s) => completeScenario(s, scenarioId)), [update, scenarioId]);
  return <PracticeBoard scenarioId={scenarioId} persist onComplete={onComplete} />;
}
