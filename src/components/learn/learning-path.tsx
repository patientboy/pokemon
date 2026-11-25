"use client";

import Link from "next/link";
import { CheckCircle2, Circle, PlayCircle, Star } from "lucide-react";
import { LESSONS, LESSON_IDS } from "@/content/lessons";
import { useProgress } from "@/lib/progress/provider";
import { PROFILE_LABELS, recommendedLessonId, recordingProfiles } from "@/lib/progress/store";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function LearningPath() {
  const { store, ready } = useProgress();
  const who = recordingProfiles(store);
  const show = who.length ? who : [store.selectedProfile];
  const rec = recommendedLessonId(store, LESSON_IDS);

  return (
    <ol aria-label="Lessons" className="grid gap-3 sm:grid-cols-2">
      {LESSONS.map((l) => {
        const status = show.map((p) => ({ p, lp: store.profiles[p].lessons[l.id] }));
        const allDone = ready && status.every((s) => s.lp?.completedAt);
        const started = ready && status.some((s) => s.lp?.checkpointId && !s.lp.completedAt);
        const isRec = ready && rec === l.id;
        return (
          <li key={l.id}>
            <Link
              href={`/learn/${l.slug}`}
              className={cn(
                "flex min-h-24 items-start gap-4 rounded-2xl border-[3px] bg-card p-4 transition-transform hover:-translate-y-0.5",
                isRec ? "border-primary shadow-[0_5px_0_0_rgba(36,87,167,0.35)]" : "border-border",
              )}
            >
              <span className={cn("flex size-12 shrink-0 items-center justify-center rounded-full text-xl font-extrabold", allDone ? "bg-success text-white dark:text-navy" : "bg-secondary text-secondary-foreground")}>{l.order}</span>
              <span className="flex flex-col gap-1">
                <span className="text-xl font-extrabold">{l.title}</span>
                <span className="text-base text-muted-foreground">{l.goal}</span>
                <span className="flex flex-wrap gap-2 pt-1">
                  {isRec && (
                    <Badge>
                      <Star className="size-4" aria-hidden /> Up next
                    </Badge>
                  )}
                  {status.map(({ p, lp }) =>
                    ready && lp?.completedAt ? (
                      <Badge key={p} variant="success">
                        <CheckCircle2 className="size-4" aria-hidden /> {PROFILE_LABELS[p]} done
                      </Badge>
                    ) : null,
                  )}
                  {started && !allDone && (
                    <Badge variant="outline">
                      <PlayCircle className="size-4" aria-hidden /> In progress
                    </Badge>
                  )}
                  {!ready && (
                    <Badge variant="outline">
                      <Circle className="size-4" aria-hidden /> {l.estimatedMinutes} min
                    </Badge>
                  )}
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
