"use client";

import Link from "next/link";
import { ArrowRight, Dices, Swords } from "lucide-react";
import { LESSONS, LESSON_IDS } from "@/content/lessons";
import { useProgress } from "@/lib/progress/provider";
import { completedLessonCount, PROFILE_LABELS, READING_LABELS, recommendedLessonId, recordingProfiles } from "@/lib/progress/store";
import type { ReadingMode } from "@/content/types";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

function CardSilhouettes() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/2 md:block">
      {[
        { r: "-12deg", t: "12%", l: "18%", bg: "#ffffff" },
        { r: "6deg", t: "20%", l: "45%", bg: "#2457a7" },
        { r: "18deg", t: "8%", l: "68%", bg: "#c62828" },
      ].map((c, i) => (
        <span
          key={i}
          className="animate-float absolute h-48 w-34 rounded-2xl border-4 border-navy shadow-xl"
          style={{ top: c.t, left: c.l, background: c.bg, ["--tilt" as string]: c.r, transform: `rotate(${c.r})`, animationDelay: `${i * 0.8}s` }}
        >
          <span className="absolute inset-3 rounded-xl border-2 border-dashed border-navy/40" />
          <span className="absolute top-1/2 left-1/2 size-10 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-navy bg-yellow" />
        </span>
      ))}
    </div>
  );
}

export function HomeHero() {
  const { store, ready, update } = useProgress();
  const who = recordingProfiles(store);
  const show = who.length ? who : [store.selectedProfile];
  const recId = recommendedLessonId(store, LESSON_IDS);
  const rec = LESSONS.find((l) => l.id === recId)!;
  const anyProgress = show.some((p) => Object.keys(store.profiles[p].lessons).length > 0);

  return (
    <section className="relative overflow-hidden rounded-3xl border-4 border-navy bg-hero px-5 py-8 text-hero-foreground shadow-[0_8px_0_0_rgba(23,38,74,0.3)] sm:px-10 sm:py-12 dark:border-outline">
      <CardSilhouettes />
      <div className="relative flex max-w-xl flex-col gap-5">
        <p className="w-fit rounded-full bg-red px-4 py-1 text-base font-extrabold text-white">Learn the Pokémon Trading Card Game</p>
        <h1 className="text-4xl sm:text-5xl">Let&apos;s learn to play, together!</h1>
        <p className="text-xl">Short lessons, friendly practice, and a helper for playing with your real cards.</p>
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Button asChild size="lg">
            <Link href={`/learn/${rec.slug}`}>
              {ready && anyProgress ? "Continue learning" : "Start learning"} <ArrowRight aria-hidden />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/practice">
              <Swords aria-hidden /> Practice together
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/tabletop">
              <Dices aria-hidden /> Play with real cards
            </Link>
          </Button>
        </div>
        <p className="text-base font-bold">{ready ? `Up next: Lesson ${rec.order}, ${rec.title}` : " "}</p>

        <div className="flex flex-col gap-3 rounded-2xl border-2 border-navy/30 bg-white/80 p-4 text-navy dark:border-outline dark:bg-card dark:text-card-foreground">
          {show.map((p) => {
            const n = completedLessonCount(store.profiles[p], LESSON_IDS);
            return (
              <div key={p} className="flex flex-col gap-1">
                <p className="text-base font-bold">
                  {PROFILE_LABELS[p]}: {ready ? `${n} of ${LESSONS.length} lessons` : "…"}
                </p>
                <Progress value={ready ? (n / LESSONS.length) * 100 : 0} aria-label={`${PROFILE_LABELS[p]} has finished ${n} of ${LESSONS.length} lessons`} />
              </div>
            );
          })}
          <fieldset className="flex flex-col gap-2">
            <legend className="text-base font-bold">How should we explain things?</legend>
            <div className="flex flex-wrap gap-2">
              {(["junior", "parent", "together"] as ReadingMode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  aria-pressed={store.readingMode === m}
                  onClick={() => update((s) => ({ ...s, readingMode: m }))}
                  className={cn("min-h-12 rounded-xl border-2 border-navy/40 px-4 text-base font-bold dark:border-outline", store.readingMode === m && "border-primary bg-primary text-primary-foreground")}
                >
                  {READING_LABELS[m]}
                </button>
              ))}
            </div>
            <p className="text-sm">
              Saving progress for: <strong>{ready ? (store.readingMode === "together" ? (who.length ? who.map((p) => PROFILE_LABELS[p]).join(" + ") : "nobody yet (choose in a lesson)") : PROFILE_LABELS[store.selectedProfile]) : "…"}</strong>.{" "}
              <Link href="/settings" className="font-bold underline">
                Change in settings
              </Link>
            </p>
          </fieldset>
        </div>
      </div>
    </section>
  );
}
