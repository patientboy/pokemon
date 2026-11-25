"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, Info, Lightbulb, RotateCcw, Undo2 } from "lucide-react";
import type { BoardActionCheck, ChooseCheck, IdentifyCheck, LessonCheck, SequenceCheck, SortCheck } from "@/content/types";
import { firstSequenceError, identifyKey, isChooseCorrect, isSequenceComplete } from "@/lib/checks";
import { TeachingCard, type RegionKey } from "@/components/cards/teaching-card";
import { PracticeBoard } from "@/components/board/practice-board";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { cn } from "@/lib/utils";
import { Dual, ReadAloud, useReadingText } from "./text-bits";

export type CheckDone = (info: { usedHint: boolean }) => void;

type Fb = { tone: "success" | "warning"; text: string } | null;

function Feedback({ fb }: { fb: Fb }) {
  return (
    <div role="status" aria-live="polite" className="min-h-6">
      {fb && (
        <Alert variant={fb.tone === "success" ? "success" : "warning"} className="animate-pop">
          {fb.tone === "success" ? <CheckCircle2 aria-hidden /> : <Info aria-hidden />}
          <p className="font-semibold">{fb.text}</p>
        </Alert>
      )}
    </div>
  );
}

function HintButton({ hint, onShow }: { hint: string; onShow: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-col gap-2">
      <Button
        variant="outline"
        size="sm"
        className="self-start"
        aria-expanded={open}
        onClick={() => {
          setOpen((o) => !o);
          onShow();
        }}
      >
        <Lightbulb aria-hidden /> {open ? "Hide hint" : "Need a hint?"}
      </Button>
      {open && (
        <Alert variant="info" role="note">
          <Lightbulb aria-hidden />
          <p>{hint}</p>
        </Alert>
      )}
    </div>
  );
}

function Prompt({ check }: { check: LessonCheck }) {
  const pick = useReadingText();
  return (
    <div className="flex flex-col gap-2">
      <Dual text={check.prompt} className="font-bold" />
      <ReadAloud text={pick(check.prompt)} className="self-start" />
    </div>
  );
}

// ---------- choose ----------

function ChooseView({ check, onDone }: { check: ChooseCheck; onDone: CheckDone }) {
  const [picked, setPicked] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);
  const [hinted, setHinted] = useState(false);
  const fb: Fb = picked === null ? null : isChooseCorrect(check, picked) ? { tone: "success", text: check.explain } : { tone: "warning", text: `${check.options.find((o) => o.id === picked)?.feedback ?? ""} Try another answer.` };
  return (
    <div className="flex flex-col gap-4">
      <Prompt check={check} />
      {check.cardIds && (
        <div className="flex flex-wrap justify-center gap-3">
          {check.cardIds.map((c) => (
            <TeachingCard key={c} cardId={c} compact />
          ))}
        </div>
      )}
      <div className={cn("grid gap-3", check.options.some((o) => o.cardIds) ? "" : "sm:grid-cols-2")} role="group" aria-label="Answers">
        {check.options.map((o) => {
          const isPicked = picked === o.id;
          const right = isPicked && isChooseCorrect(check, o.id);
          return (
            <button
              key={o.id}
              type="button"
              disabled={solved && !right}
              aria-pressed={isPicked}
              onClick={() => {
                setPicked(o.id);
                if (isChooseCorrect(check, o.id) && !solved) {
                  setSolved(true);
                  onDone({ usedHint: hinted });
                }
              }}
              className={cn(
                "flex min-h-14 flex-col items-start gap-2 rounded-xl border-[3px] border-border bg-card px-4 py-3 text-left text-lg font-bold transition-colors hover:border-primary disabled:opacity-60",
                isPicked && !right && "border-yellow bg-accent",
                right && "border-success bg-success-soft",
              )}
            >
              <span>{o.label}</span>
              {o.cardIds && (
                <span className="flex flex-wrap gap-2">
                  {o.cardIds.map((c) => (
                    <TeachingCard key={c} cardId={c} compact className="pointer-events-none" />
                  ))}
                </span>
              )}
            </button>
          );
        })}
      </div>
      <Feedback fb={fb} />
      {!solved && <HintButton hint={check.hint} onShow={() => setHinted(true)} />}
    </div>
  );
}

// ---------- sort ----------

const ZONE_GRID: Record<string, string> = {
  prizes: "row-span-2",
  active: "col-span-2 border-red",
  deck: "",
  bench: "col-span-2",
  discard: "",
  hand: "col-span-3",
};

function SortView({ check, onDone }: { check: SortCheck; onDone: CheckDone }) {
  const [placed, setPlaced] = useState<Record<string, string>>({});
  const [sel, setSel] = useState<string | null>(null);
  const [fb, setFb] = useState<Fb>(null);
  const [hinted, setHinted] = useState(false);
  const remaining = check.items.filter((i) => !placed[i.id]);
  const done = remaining.length === 0;
  const label = (id: string) => check.items.find((i) => i.id === id)?.label ?? id;

  const drop = (binId: string) => {
    if (!sel) {
      setFb({ tone: "warning", text: "First tap a card or piece, then tap where it goes." });
      return;
    }
    const bin = check.bins.find((b) => b.id === binId)!;
    if (check.answer[sel] === binId) {
      const next = { ...placed, [sel]: binId };
      setPlaced(next);
      setSel(null);
      const left = check.items.filter((i) => !next[i.id]).length;
      if (left === 0) {
        setFb({ tone: "success", text: check.explain });
        onDone({ usedHint: hinted });
      } else setFb({ tone: "success", text: `Yes! ${label(sel)} goes in ${bin.label}. ${left} to go.` });
    } else {
      setFb({ tone: "warning", text: `Hmm, ${label(sel)} doesn't go in ${bin.label}. Try another spot!` });
    }
  };

  const binButton = (b: SortCheck["bins"][number], extra = "") => (
    <button
      key={b.id}
      type="button"
      onClick={() => drop(b.id)}
      disabled={done}
      aria-label={`${b.label}${b.description ? `, ${b.description}` : ""}. ${sel ? `Put ${label(sel)} here.` : ""} Has ${Object.values(placed).filter((v) => v === b.id).length} placed.`}
      className={cn(
        "flex min-h-24 flex-col items-stretch gap-2 rounded-xl border-[3px] border-dashed border-outline/60 bg-card p-3 text-left transition-colors",
        sel && "border-solid border-primary hover:bg-info-soft",
        extra,
      )}
    >
      <span className="text-lg font-extrabold">{b.label}</span>
      {b.description && <span className="text-sm text-muted-foreground">{b.description}</span>}
      <span className="flex flex-wrap gap-1">
        {check.items
          .filter((i) => placed[i.id] === b.id)
          .map((i) => (
            <span key={i.id} className="rounded-full bg-success-soft px-2 py-0.5 text-sm font-bold text-success">
              ✓ {i.label}
            </span>
          ))}
      </span>
    </button>
  );

  return (
    <div className="flex flex-col gap-4">
      <Prompt check={check} />
      <div className="flex flex-col gap-2">
        <p className="text-base font-bold">{done ? "All sorted!" : sel ? `Now tap where ${label(sel)} goes.` : "Tap one to pick it up:"}</p>
        <div className="flex flex-wrap gap-3" role="group" aria-label="Things to sort">
          {remaining.map((i) => (
            <button
              key={i.id}
              type="button"
              aria-pressed={sel === i.id}
              onClick={() => setSel(sel === i.id ? null : i.id)}
              className={cn("rounded-2xl transition-transform", sel === i.id && "-translate-y-1 ring-4 ring-yellow ring-offset-2 ring-offset-background", !i.cardId && "min-h-12 border-[3px] border-navy bg-white px-4 py-2 text-left text-base font-bold text-navy dark:border-outline")}
            >
              {i.cardId ? <TeachingCard cardId={i.cardId} compact className="pointer-events-none" /> : i.label}
              <span className="sr-only">{sel === i.id ? " (picked up)" : ""}</span>
            </button>
          ))}
        </div>
      </div>
      {check.layout === "play-area" ? (
        <div className="grid grid-cols-3 gap-2 rounded-2xl border-2 border-outline bg-mat p-3" role="group" aria-label="Play area spots">
          {["prizes", "active", "deck", "bench", "discard", "hand"].map((id) => {
            const b = check.bins.find((x) => x.id === id);
            return b ? binButton(b, ZONE_GRID[id]) : null;
          })}
        </div>
      ) : (
        <div className={cn("grid gap-3", check.bins.length >= 4 ? "grid-cols-2 lg:grid-cols-4" : check.bins.length === 3 ? "sm:grid-cols-3" : "grid-cols-2")} role="group" aria-label="Places to sort into">
          {check.bins.map((b) => binButton(b))}
        </div>
      )}
      <Feedback fb={fb} />
      {!done && <HintButton hint={check.hint} onShow={() => setHinted(true)} />}
    </div>
  );
}

// ---------- identify ----------

function IdentifyView({ check, onDone }: { check: IdentifyCheck; onDone: CheckDone }) {
  const [step, setStep] = useState(0);
  const [found, setFound] = useState<RegionKey[]>([]);
  const [wrong, setWrong] = useState<RegionKey | null>(null);
  const [fb, setFb] = useState<Fb>(null);
  const [hinted, setHinted] = useState(false);
  const done = step >= check.targets.length;
  const target = check.targets[Math.min(step, check.targets.length - 1)];

  return (
    <div className="flex flex-col gap-4">
      <Prompt check={check} />
      <p className="rounded-xl bg-secondary px-4 py-3 text-xl font-extrabold text-secondary-foreground" aria-live="polite">
        {done ? "You found them all!" : `${step + 1} of ${check.targets.length}: ${target.ask}`}
      </p>
      <ReadAloud text={done ? "You found them all!" : target.ask} className="self-start" />
      <div className="flex justify-center">
        <TeachingCard
          cardId={check.cardId}
          found={found}
          wrong={wrong}
          onRegion={(k) => {
            if (done) return;
            if (k === identifyKey(target)) {
              const nf = [...found, k];
              setFound(nf);
              setWrong(null);
              const next = step + 1;
              setStep(next);
              if (next >= check.targets.length) {
                setFb({ tone: "success", text: check.explain });
                onDone({ usedHint: hinted });
              } else setFb({ tone: "success", text: "Found it! Next one." });
            } else {
              setWrong(k);
              setFb({ tone: "warning", text: "That's a different part. Look again!" });
            }
          }}
        />
      </div>
      <Feedback fb={fb} />
      {!done && <HintButton hint={check.hint} onShow={() => setHinted(true)} />}
    </div>
  );
}

// ---------- sequence ----------

/** Deterministic shuffle so server and client match and no randomness runs during render. */
function scramble<T extends { id: string }>(items: T[]): T[] {
  const score = (s: string) => [...s].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 997, 7);
  const out = [...items].sort((a, b) => score(a.id) - score(b.id));
  return out.every((x, i) => x.id === items[i].id) ? [...items].reverse() : out;
}

function SequenceView({ check, onDone }: { check: SequenceCheck; onDone: CheckDone }) {
  const pool = useMemo(() => scramble(check.items), [check.items]);
  const [order, setOrder] = useState<string[]>([]);
  const [fb, setFb] = useState<Fb>(null);
  const [hinted, setHinted] = useState(false);
  const done = isSequenceComplete(check, order);
  const label = (id: string) => check.items.find((i) => i.id === id)?.label ?? id;

  return (
    <div className="flex flex-col gap-4">
      <Prompt check={check} />
      <ol className="flex flex-col gap-2" aria-label="Your order so far">
        {check.answer.map((_, i) => (
          <li key={i} className={cn("flex min-h-12 items-center gap-3 rounded-xl border-2 px-3 py-2 text-base font-bold", order[i] ? "border-success bg-success-soft" : "border-dashed border-outline/50 bg-card text-muted-foreground")}>
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground">{i + 1}</span>
            {order[i] ? label(order[i]) : "…"}
          </li>
        ))}
      </ol>
      {!done && (
        <div className="flex flex-col gap-2">
          <p className="text-base font-bold">Tap the step that comes next:</p>
          <div className="grid gap-2 sm:grid-cols-2" role="group" aria-label="Steps to choose from">
            {pool
              .filter((i) => !order.includes(i.id))
              .map((i) => (
                <Button
                  key={i.id}
                  variant="outline"
                  className="h-auto justify-start py-3 text-left whitespace-normal"
                  onClick={() => {
                    const next = [...order, i.id];
                    if (firstSequenceError(check, next) !== -1) {
                      setFb({ tone: "warning", text: `Not yet! “${i.label}” comes later. What happens before it?` });
                      return;
                    }
                    setOrder(next);
                    if (isSequenceComplete(check, next)) {
                      setFb({ tone: "success", text: check.explain });
                      onDone({ usedHint: hinted });
                    } else setFb({ tone: "success", text: "Yes! What's next?" });
                  }}
                >
                  {i.label}
                </Button>
              ))}
          </div>
          {order.length > 0 && (
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" onClick={() => setOrder(order.slice(0, -1))}>
                <Undo2 aria-hidden /> Undo
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setOrder([])}>
                <RotateCcw aria-hidden /> Start over
              </Button>
            </div>
          )}
        </div>
      )}
      <Feedback fb={fb} />
      {!done && <HintButton hint={check.hint} onShow={() => setHinted(true)} />}
    </div>
  );
}

// ---------- board action ----------

function BoardView({ check, onDone }: { check: BoardActionCheck; onDone: CheckDone }) {
  const [solved, setSolved] = useState(false);
  return (
    <div className="flex flex-col gap-4">
      <Prompt check={check} />
      <PracticeBoard
        scenarioId={check.scenarioId}
        compactIntro
        onComplete={() => {
          setSolved(true);
          onDone({ usedHint: false });
        }}
      />
      {solved && <Feedback fb={{ tone: "success", text: check.explain }} />}
    </div>
  );
}

export function CheckView({ check, onDone }: { check: LessonCheck; onDone: CheckDone }) {
  switch (check.kind) {
    case "choose":
      return <ChooseView check={check} onDone={onDone} />;
    case "sort":
      return <SortView check={check} onDone={onDone} />;
    case "identify":
      return <IdentifyView check={check} onDone={onDone} />;
    case "sequence":
      return <SequenceView check={check} onDone={onDone} />;
    case "board-action":
      return <BoardView check={check} onDone={onDone} />;
  }
}
