"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Award, RotateCcw, Users } from "lucide-react";
import type { Lesson, ProfileId } from "@/content/types";
import { LESSONS } from "@/content/lessons";
import { useProgress } from "@/lib/progress/provider";
import { completeLesson, markCheckComplete, PROFILE_LABELS, recordingProfiles, restartLesson, setCheckpoint } from "@/lib/progress/store";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Alert } from "@/components/ui/alert";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { TeachingCard } from "@/components/cards/teaching-card";
import { Diagram } from "./diagrams";
import { CheckView } from "./check-views";
import { Dual, ParentNotes, ReadAloud, RuleRefs, useReadingText } from "./text-bits";

type Stage = { id: string; kind: "intro" | "step" | "check" | "recap"; index: number };

function stagesOf(l: Lesson): Stage[] {
  return [
    { id: "intro", kind: "intro", index: 0 },
    ...l.juniorSteps.map((s, i) => ({ id: s.id, kind: "step" as const, index: i })),
    ...l.checks.map((c, i) => ({ id: c.id, kind: "check" as const, index: i })),
    { id: "recap", kind: "recap", index: 0 },
  ];
}

export function WhoIsLearning() {
  const { store, update } = useProgress();
  const toggle = (p: ProfileId, on: boolean) =>
    update((s) => ({ ...s, sessionParticipants: on ? [...new Set([...s.sessionParticipants, p])] : s.sessionParticipants.filter((x) => x !== p) }));
  return (
    <fieldset className="flex flex-col gap-3 rounded-2xl border-2 border-primary/50 bg-info-soft p-4">
      <legend className="flex items-center gap-2 px-1 text-lg font-extrabold">
        <Users className="size-5" aria-hidden /> Learning together: who is learning right now?
      </legend>
      <p className="text-base">We save progress only for the people you tick. You can change this any time.</p>
      <div className="flex flex-wrap gap-4">
        {(["junior", "parent"] as ProfileId[]).map((p) => (
          <div key={p} className="flex min-h-12 items-center gap-3">
            <Checkbox id={`who-${p}`} checked={store.sessionParticipants.includes(p)} onCheckedChange={(v) => toggle(p, v === true)} />
            <Label htmlFor={`who-${p}`}>{PROFILE_LABELS[p]}</Label>
          </div>
        ))}
      </div>
    </fieldset>
  );
}

export function LessonPlayer({ lesson }: { lesson: Lesson }) {
  const { store, ready, update, saveStatus } = useProgress();
  const pick = useReadingText();
  const stages = useMemo(() => stagesOf(lesson), [lesson]);
  const recorders = recordingProfiles(store);
  const lead = recorders[0] ?? store.selectedProfile;
  const saved = store.profiles[lead].lessons[lesson.id];
  const [pos, setPos] = useState<number | null>(null);
  const [doneChecks, setDoneChecks] = useState<string[]>([]);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);

  // Resume from the saved checkpoint once progress has loaded.
  useEffect(() => {
    if (!ready || pos !== null) return;
    const i = saved?.checkpointId ? stages.findIndex((s) => s.id === saved.checkpointId) : 0;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- resume position after storage loads
    setPos(i < 0 ? 0 : i);
    setDoneChecks(saved?.completedCheckIds ?? []);
  }, [ready, pos, saved, stages]);

  const current = stages[pos ?? 0];

  useEffect(() => {
    if (pos === null) return;
    if (first.current) {
      first.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [pos]);

  const needsWho = store.readingMode === "together" && store.sessionParticipants.length === 0;

  const go = (i: number) => {
    const s = stages[i];
    setPos(i);
    if (!needsWho) {
      if (s.kind === "recap") update((st) => completeLesson(setCheckpoint(st, lesson.id, "recap"), lesson.id, lesson.badge.id, new Date().toISOString()));
      else update((st) => setCheckpoint(st, lesson.id, s.id));
    }
  };

  if (!ready || pos === null) {
    return <p className="text-lg">Getting your lesson ready…</p>;
  }

  const checkDone = current.kind === "check" && doneChecks.includes(current.id);
  const canNext = current.kind !== "check" || checkDone;
  const total = stages.length - 1;
  const next = LESSONS.find((l) => l.order === lesson.order + 1);
  const isBoardLesson = lesson.checks.some((c) => c.kind === "board-action");

  let body: ReactNode = null;
  let title = "";
  if (current.kind === "intro") {
    title = lesson.title;
    body = (
      <div className="flex flex-col gap-4">
        <p className="text-xl">
          <strong>Goal:</strong> {lesson.goal}
        </p>
        <p className="text-base text-muted-foreground">About {lesson.estimatedMinutes} minutes. You can stop any time and come back.</p>
        {lesson.reducedScenarioNote && (
          <Alert variant="warning">
            <p className="font-bold">{lesson.reducedScenarioNote}</p>
          </Alert>
        )}
        <ReadAloud text={`${lesson.title}. ${lesson.goal}`} className="self-start" />
      </div>
    );
  } else if (current.kind === "step") {
    const step = lesson.juniorSteps[current.index];
    title = `Let's learn (${current.index + 1} of ${lesson.juniorSteps.length})`;
    body = (
      <div className="flex flex-col gap-4">
        <Dual text={step.text} className="font-semibold" />
        <ReadAloud text={pick(step.text)} className="self-start" />
        {step.kind === "cards" && (
          <div className="flex flex-wrap justify-center gap-4">
            {step.cardIds.map((c) => (
              <TeachingCard key={c} cardId={c} />
            ))}
          </div>
        )}
        {step.kind === "diagram" && <Diagram id={step.diagram} />}
        {current.index === lesson.juniorSteps.length - 1 && <ParentNotes notes={lesson.parentNotes} />}
      </div>
    );
  } else if (current.kind === "check") {
    const check = lesson.checks[current.index];
    title = `Your turn to try (${current.index + 1} of ${lesson.checks.length})`;
    body = (
      <CheckView
        key={check.id}
        check={check}
        onDone={() => {
          setDoneChecks((d) => (d.includes(check.id) ? d : [...d, check.id]));
          if (!needsWho) update((st) => markCheckComplete(st, lesson.id, check.id));
        }}
      />
    );
  } else {
    title = "You did it!";
    body = (
      <div className="flex flex-col gap-4">
        <div className="animate-pop flex items-center gap-3 rounded-2xl border-4 border-yellow bg-secondary p-4 text-secondary-foreground">
          <Award className="size-12 shrink-0" aria-hidden />
          <div>
            <p className="text-sm font-bold uppercase">Badge earned</p>
            <p className="text-2xl font-extrabold">{lesson.badge.label}</p>
          </div>
        </div>
        <h3 className="text-xl font-extrabold">Remember:</h3>
        <ul className="flex flex-col gap-2">
          {lesson.recap.map((r) => (
            <li key={r} className="flex gap-2 text-lg">
              <span aria-hidden>⭐</span>
              {r}
            </li>
          ))}
        </ul>
        <ReadAloud text={`You did it! ${lesson.recap.join(" ")}`} className="self-start" />
        {isBoardLesson && <p className="text-base text-muted-foreground">The practice board in this lesson was a small part of a regular game. A regular game uses 60-card decks and 6 Prize cards each.</p>}
        <RuleRefs refs={lesson.ruleRefs} />
        <div className="flex flex-wrap gap-3">
          {next ? (
            <Button asChild size="lg">
              <Link href={`/learn/${next.slug}`}>
                Next lesson: {next.title} <ArrowRight aria-hidden />
              </Link>
            </Button>
          ) : (
            <Button asChild size="lg">
              <Link href="/tabletop">
                Play with real cards <ArrowRight aria-hidden />
              </Link>
            </Button>
          )}
          <Button
            variant="outline"
            onClick={() => {
              if (!needsWho) update((st) => restartLesson(st, lesson.id));
              setDoneChecks([]);
              setPos(0);
            }}
          >
            <RotateCcw aria-hidden /> Play this lesson again
          </Button>
          <Button asChild variant="ghost">
            <Link href="/learn">All lessons</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <article className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <p className="text-base font-bold text-muted-foreground">
          Lesson {lesson.order} of {LESSONS.length} · {lesson.title}
        </p>
        <Progress value={Math.round(((pos ?? 0) / total) * 100)} aria-label={`Step ${(pos ?? 0) + 1} of ${stages.length}`} />
      </div>

      {store.readingMode === "together" && <WhoIsLearning />}
      {needsWho && (
        <Alert variant="info">
          <p>Tick who is learning to save progress. You can still explore the lesson without saving.</p>
        </Alert>
      )}
      {saveStatus === "unavailable" && (
        <Alert variant="info">
          <p>Progress will not be saved in this browser, but you can still learn.</p>
        </Alert>
      )}

      <section className="flex flex-col gap-4 rounded-3xl border-[3px] border-navy/80 bg-card p-5 shadow-[0_6px_0_0_rgba(23,38,74,0.15)] sm:p-7 dark:border-outline">
        <h2 ref={headingRef} tabIndex={-1} className="text-2xl outline-none sm:text-3xl">
          {title}
        </h2>
        {body}
      </section>

      <nav aria-label="Lesson steps" className="sticky bottom-2 z-10 flex items-center justify-between gap-3 rounded-2xl border-2 border-border bg-background/95 p-2 backdrop-blur">
        <Button variant="outline" onClick={() => go(Math.max(0, (pos ?? 0) - 1))} disabled={(pos ?? 0) === 0}>
          <ArrowLeft aria-hidden /> Back
        </Button>
        {current.kind !== "recap" && (
          <Button size="lg" onClick={() => go((pos ?? 0) + 1)} disabled={!canNext} aria-describedby={!canNext ? "next-help" : undefined}>
            {current.kind === "intro" ? "Let's start" : stages[(pos ?? 0) + 1]?.kind === "recap" ? "Finish" : "Next"} <ArrowRight aria-hidden />
          </Button>
        )}
      </nav>
      {!canNext && (
        <p id="next-help" className="text-center text-base text-muted-foreground">
          Finish this try to keep going. Hints are always okay!
        </p>
      )}
    </article>
  );
}
