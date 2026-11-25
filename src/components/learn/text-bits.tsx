"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ChevronDown, Square, Volume2, VolumeX } from "lucide-react";
import { useProgress } from "@/lib/progress/provider";
import { speak, speechSupport, stopSpeaking } from "@/lib/narration/speech";
import { RULES } from "@/content/rules";
import { SOURCES } from "@/content/sources";
import type { DualText, RuleRef, TeachingNote } from "@/content/types";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Pick the right wording for the current reading mode. */
export function useReadingText() {
  const { store } = useProgress();
  const mode = store.readingMode;
  return (t: DualText) => (mode === "parent" ? (t.parent ?? t.junior) : t.junior);
}

export function Dual({ text, className }: { text: DualText; className?: string }) {
  const pick = useReadingText();
  return <p className={cn("text-lg leading-relaxed sm:text-xl", className)}>{pick(text)}</p>;
}

const noop = () => () => {};

/**
 * Optional read-aloud. Shown only when the read-aloud setting is on.
 * Reads the displayed text, never answers.
 */
export function ReadAloud({ text, className }: { text: string; className?: string }) {
  const { store } = useProgress();
  const support = useSyncExternalStore(noop, speechSupport, () => "unsupported" as const);
  const [speaking, setSpeaking] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => () => stopSpeaking(), []);
  useEffect(() => {
    stopSpeaking();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reset speaking state when the text changes
    setSpeaking(false);
  }, [text]);

  if (!store.preferences.readAloud) return null;
  if (support === "unsupported" || failed) {
    return (
      <p className={cn("flex items-center gap-2 text-sm text-muted-foreground", className)} role="note">
        <VolumeX className="size-4" aria-hidden /> Read-aloud isn&apos;t available in this browser. The words are all on screen.
      </p>
    );
  }
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className={className}
      aria-pressed={speaking}
      onClick={() => {
        if (speaking) {
          stopSpeaking();
          setSpeaking(false);
          return;
        }
        const ok = speak(text, () => setSpeaking(false));
        if (ok) setSpeaking(true);
        else setFailed(true);
      }}
    >
      {speaking ? <Square aria-hidden /> : <Volume2 aria-hidden />}
      {speaking ? "Stop reading" : "Read to me"}
    </Button>
  );
}

export function RuleRefs({ refs, className }: { refs: RuleRef[]; className?: string }) {
  if (!refs.length) return null;
  const unique = refs.filter((r, i) => refs.findIndex((x) => x.ruleId === r.ruleId) === i);
  return (
    <div className={cn("text-sm text-muted-foreground", className)}>
      <span className="font-bold">Rule sources: </span>
      {unique.map((r, i) => (
        <span key={r.ruleId}>
          {i > 0 && "; "}
          <Link href={`/sources#rule-${r.ruleId}`} className="underline hover:no-underline">
            {SOURCES[r.sourceId].title}, {r.section}
          </Link>
        </span>
      ))}
      <span className="sr-only">. Each link explains the rule {unique.map((r) => RULES[r.ruleId].claim).join(" ")}</span>
    </div>
  );
}

/** Expandable grown-up notes. Hidden in Junior reading mode. */
export function ParentNotes({ notes }: { notes: TeachingNote[] }) {
  const { store } = useProgress();
  if (store.readingMode === "junior" || notes.length === 0) return null;
  return (
    <section aria-label="Notes for grown-ups" className="flex flex-col gap-2">
      {notes.map((n) => (
        <details key={n.id} className="group rounded-xl border-2 border-primary/40 bg-info-soft p-4 open:pb-4" open={store.readingMode === "parent"}>
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-2 text-lg font-bold">
            <span>For grown-ups: {n.title}</span>
            <ChevronDown className="size-5 transition-transform group-open:rotate-180" aria-hidden />
          </summary>
          <p className="mt-2 text-base">{n.body}</p>
          {n.askTogether && (
            <p className="mt-2 text-base">
              <strong>Ask together:</strong> {n.askTogether}
            </p>
          )}
          <RuleRefs refs={n.ruleRefs} className="mt-2" />
        </details>
      ))}
    </section>
  );
}
