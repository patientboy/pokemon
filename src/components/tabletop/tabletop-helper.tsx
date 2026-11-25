"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeftRight, Coins, Minus, Plus, Printer, RotateCcw, Undo2 } from "lucide-react";
import {
  adjustPrizes,
  chooseFirst,
  cryptoRandom,
  flipCoin,
  initialTabletop,
  isFirstPlayersFirstTurn,
  isOwnFirstTurn,
  nextTurn,
  parseTabletop,
  SEAT_LABELS,
  TABLETOP_KEY,
  toggleDone,
  undo,
  type Reminders,
  type Seat,
  type TabletopState,
} from "@/lib/tabletop";
import { getBrowserStorage, safeRead, safeWrite } from "@/lib/progress/storage";
import { ruleRef } from "@/content/rules";
import { RuleRefs } from "@/components/learn/text-bits";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";

const REMINDERS: { key: keyof Reminders; label: string }[] = [
  { key: "energy", label: "Attached 1 Energy from my hand" },
  { key: "supporter", label: "Played my 1 Supporter" },
  { key: "retreat", label: "Retreated my Active Pokémon" },
];

export function TabletopHelper() {
  const [s, setS] = useState<TabletopState>(initialTabletop);
  const [loaded, setLoaded] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    const r = safeRead(getBrowserStorage(), TABLETOP_KEY);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time load from browser storage
    if (r.ok) setS(parseTabletop(r.value));
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) safeWrite(getBrowserStorage(), TABLETOP_KEY, JSON.stringify(s));
  }, [s, loaded]);

  const apply = (next: TabletopState, say: string) => {
    setS(next);
    setMsg(say);
  };

  const other = (p: Seat): Seat => (p === "a" ? "b" : "a");

  return (
    <div className="flex flex-col gap-6">
      <p className="sr-only" role="status" aria-live="polite">
        {msg}
      </p>

      <Alert variant="info">
        <p>
          <strong>These are reminders, not a referee.</strong> Real cards can change what is allowed. Read each card and follow its text. This helper never decides who wins.
        </p>
      </Alert>

      {/* Whose turn + Prize counters */}
      <section aria-label="Turn and Prize cards" className="grid gap-4 md:grid-cols-2">
        {(["a", "b"] as Seat[]).map((p) => {
          const active = s.current === p;
          return (
            <div key={p} className={cn("flex flex-col gap-3 rounded-2xl border-[3px] p-4", active ? "border-primary bg-info-soft" : "border-border bg-card")}>
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-2xl">{SEAT_LABELS[p]}</h2>
                {active && <span className="rounded-full bg-primary px-3 py-1 text-base font-bold text-primary-foreground">Their turn</span>}
              </div>
              <p className="text-base font-bold">Remaining Prize cards</p>
              <div className="flex items-center gap-3">
                <Button variant="outline" size="icon" aria-label={`${SEAT_LABELS[p]} took a Prize card: one fewer remaining`} disabled={s.prizes[p] === 0} onClick={() => apply(adjustPrizes(s, p, -1), `${SEAT_LABELS[p]} has ${s.prizes[p] - 1} Prize cards remaining.`)}>
                  <Minus aria-hidden />
                </Button>
                <output className="min-w-16 text-center text-5xl font-extrabold" aria-label={`${SEAT_LABELS[p]} remaining Prize cards`}>
                  {s.prizes[p]}
                </output>
                <Button variant="outline" size="icon" aria-label={`Add one remaining Prize card for ${SEAT_LABELS[p]}`} disabled={s.prizes[p] === 6} onClick={() => apply(adjustPrizes(s, p, 1), `${SEAT_LABELS[p]} has ${s.prizes[p] + 1} Prize cards remaining.`)}>
                  <Plus aria-hidden />
                </Button>
              </div>
              {s.prizes[p] === 0 && <p className="text-base font-bold">{SEAT_LABELS[p]} shows 0 Prize cards left. Check the table together: if they really took their last Prize card, they win!</p>}
            </div>
          );
        })}
      </section>

      {/* Turn controls */}
      <section aria-labelledby="turn-h" className="flex flex-col gap-4 rounded-2xl border-2 border-border bg-card p-4">
        <h2 id="turn-h" className="text-2xl">
          {SEAT_LABELS[s.current]}&apos;s turn {s.firstPlayer ? `(game turn ${s.turn})` : ""}
        </h2>
        {!s.firstPlayer ? (
          <div className="flex flex-col gap-2">
            <p className="text-lg">Who goes first? Flip the coin below, then the winner of the flip decides.</p>
            <div className="flex flex-wrap gap-2">
              {(["a", "b"] as Seat[]).map((p) => (
                <Button key={p} variant="secondary" onClick={() => apply(chooseFirst(s, p), `${SEAT_LABELS[p]} goes first.`)}>
                  {SEAT_LABELS[p]} goes first
                </Button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {isFirstPlayersFirstTurn(s) && (
              <Alert variant="warning">
                <p>
                  <strong>Going-first reminder:</strong> on this very first turn, {SEAT_LABELS[s.current]} does not attack and can&apos;t play a Supporter.
                </p>
              </Alert>
            )}
            {isOwnFirstTurn(s) && (
              <p className="text-base">
                <strong>First-turn reminder:</strong> nobody evolves on their own first turn.
              </p>
            )}
            <ol className="flex flex-col gap-1 text-lg">
              <li>1. Draw a card. (Can&apos;t draw at the start of your turn? Then the other player wins.)</li>
              <li>2. Do things in any order: Basic Pokémon to Bench, evolve, attach 1 Energy, Trainers (1 Supporter, 1 Stadium), retreat once, Abilities.</li>
              <li>3. Attack, then the turn ends. Then do Pokémon Checkup.</li>
            </ol>
            <fieldset className="flex flex-col gap-2">
              <legend className="text-base font-bold">Once-per-turn reminders (tick when done)</legend>
              {REMINDERS.map((r) => (
                <div key={r.key} className="flex min-h-12 items-center gap-3">
                  <Checkbox id={`rem-${r.key}`} checked={s.done[r.key]} onCheckedChange={() => apply(toggleDone(s, r.key), `${r.label}: ${s.done[r.key] ? "not done" : "done"}.`)} />
                  <Label htmlFor={`rem-${r.key}`} className={cn(s.done[r.key] && "text-muted-foreground line-through")}>
                    {r.label}
                  </Label>
                </div>
              ))}
            </fieldset>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button size="lg" className="self-start">
                  <ArrowLeftRight aria-hidden /> End turn: switch to {SEAT_LABELS[other(s.current)]}
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogTitle>Is {SEAT_LABELS[s.current]}&apos;s turn over?</AlertDialogTitle>
                <AlertDialogDescription>Did you do Pokémon Checkup? The reminders will reset for {SEAT_LABELS[other(s.current)]}.</AlertDialogDescription>
                <AlertDialogFooter>
                  <AlertDialogCancel>Not yet</AlertDialogCancel>
                  <AlertDialogAction className="bg-primary text-primary-foreground" onClick={() => apply(nextTurn(s), `Now it's ${SEAT_LABELS[other(s.current)]}'s turn.`)}>
                    Yes, switch turns
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </>
        )}
      </section>

      {/* Coin */}
      <section aria-labelledby="coin-h" className="flex flex-col gap-3 rounded-2xl border-2 border-border bg-card p-4">
        <h2 id="coin-h" className="text-2xl">
          Coin flip
        </h2>
        <div className="flex flex-wrap items-center gap-4">
          <Button variant="secondary" size="lg" onClick={() => {
            const next = flipCoin(s, cryptoRandom);
            apply(next, `The coin landed on ${next.coin}.`);
          }}>
            <Coins aria-hidden /> Flip the coin
          </Button>
          <div aria-live="polite" className={cn("flex size-24 items-center justify-center rounded-full border-4 border-navy text-xl font-extrabold", s.coin === "heads" ? "bg-yellow text-navy" : s.coin === "tails" ? "bg-blue text-white" : "bg-muted text-muted-foreground")}>
            {s.coin === "heads" ? "Heads" : s.coin === "tails" ? "Tails" : "—"}
          </div>
        </div>
        <p className="text-sm text-muted-foreground">The result stays until you flip again. It uses your browser&apos;s random number generator.</p>
      </section>

      {/* Undo / reset / print */}
      <section aria-label="Helper controls" className="no-print flex flex-wrap gap-3">
        <Button variant="outline" disabled={s.history.length === 0} onClick={() => apply(undo(s), "Undid the last change.")}>
          <Undo2 aria-hidden /> Undo last change
        </Button>
        <Button variant="outline" onClick={() => window.print()}>
          <Printer aria-hidden /> Print turn reference
        </Button>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="outline">
              <RotateCcw aria-hidden /> New game
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogTitle>Start a new game?</AlertDialogTitle>
            <AlertDialogDescription>Grown-up check: this resets the turn, reminders, and both Prize counters to 6. Lesson progress is not affected.</AlertDialogDescription>
            <AlertDialogFooter>
              <AlertDialogCancel>Keep playing</AlertDialogCancel>
              <AlertDialogAction onClick={() => apply(initialTabletop(), "Started a new game.")}>Yes, reset</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </section>

      <section aria-labelledby="setup-h" className="flex flex-col gap-2 rounded-2xl border-2 border-border bg-card p-4">
        <h2 id="setup-h" className="text-2xl">
          Setting up (regular game)
        </h2>
        <ol className="list-decimal pl-6 text-lg">
          <li>Shake hands. Flip a coin; the winner chooses who goes first.</li>
          <li>Shuffle your 60-card deck and draw 7 cards.</li>
          <li>No Basic Pokémon? Show your hand, shuffle it back, and draw 7 again (a mulligan).</li>
          <li>Put 1 Basic Pokémon face down as your Active Pokémon, and up to 5 more on your Bench.</li>
          <li>Put the top 6 cards of your deck face down as your Prize cards.</li>
          <li>Flip your Pokémon face up and start!</li>
        </ol>
        <p className="text-base">
          Want to learn it step by step? Try <Link href="/learn/get-ready-to-play" className="font-bold underline">Lesson 4: Get ready to play</Link>.
        </p>
        <RuleRefs refs={[ruleRef("setup-order"), ruleRef("mulligan"), ruleRef("turn-parts"), ruleRef("first-player-no-attack"), ruleRef("first-player-no-supporter"), ruleRef("energy-once"), ruleRef("supporter-once"), ruleRef("retreat-once"), ruleRef("win-three-ways")]} />
      </section>
    </div>
  );
}
