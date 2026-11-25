"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Eye, Info, Lightbulb, RotateCcw, Sparkles, StepForward } from "lucide-react";
import { getCard, getPokemon, TEACHING_CARD_LABEL } from "@/content/cards";
import { getScenario, type ScenarioDef } from "@/content/scenarios";
import { actor, applyAction, attachedEnergyTypes, describeCost, rivalNextAction } from "@/lib/game/engine";
import type { Action, GameState, PlayerId } from "@/lib/game/types";
import { getBrowserStorage, safeRead, safeWrite } from "@/lib/progress/storage";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { EnergySymbol } from "@/components/cards/energy-symbol";
import { TeachingCard } from "@/components/cards/teaching-card";
import { RuleRefs } from "@/components/learn/text-bits";
import { BoardCard } from "./board-card";
import { cn } from "@/lib/utils";

type Mode =
  | { kind: "none" }
  | { kind: "hand"; iid: string }
  | { kind: "retreat-pick" }
  | { kind: "retreat-discard"; newActive: string; chosen: string[] };

type Msg = { tone: "info" | "success" | "warning"; text: string };

const SAVE_PREFIX = "pokemon-together.practice.";

function loadSaved(id: string): GameState | null {
  const r = safeRead(getBrowserStorage(), SAVE_PREFIX + id);
  if (!r.ok || !r.value) return null;
  try {
    const s = JSON.parse(r.value) as GameState;
    return s && s.version === 1 && s.scenarioId === id && s.players && s.cards ? s : null;
  } catch {
    return null;
  }
}

export function PracticeBoard({ scenarioId, onComplete, persist = false, compactIntro = false }: { scenarioId: string; onComplete?: () => void; persist?: boolean; compactIntro?: boolean }) {
  const scenario = getScenario(scenarioId) as ScenarioDef;
  const [game, setGame] = useState<GameState>(() => scenario.build());
  const [mode, setMode] = useState<Mode>({ kind: "none" });
  const [msg, setMsg] = useState<Msg | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [inspect, setInspect] = useState<string | null>(null);
  const [resumed, setResumed] = useState(false);
  const completedRef = useRef(false);
  const complete = scenario.isComplete(game);

  // Resume a saved practice game after hydration.
  useEffect(() => {
    if (!persist) return;
    const saved = loadSaved(scenarioId);
    if (saved) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time resume from browser storage
      setGame(saved);
      setResumed(true);
    }
  }, [persist, scenarioId]);

  useEffect(() => {
    if (persist) safeWrite(getBrowserStorage(), SAVE_PREFIX + scenarioId, JSON.stringify(game));
  }, [game, persist, scenarioId]);

  useEffect(() => {
    if (complete && !completedRef.current) {
      completedRef.current = true;
      onComplete?.();
    }
  }, [complete, onComplete]);

  const run = (a: Action) => {
    const before = game.log.length;
    const r = applyAction(game, a);
    if (!r.result.ok) {
      setMsg({ tone: "warning", text: `Not yet! ${r.result.message}` });
      return;
    }
    setGame(r.state);
    setMode({ kind: "none" });
    setShowHint(false);
    const lines = r.state.log.slice(before).map((l) => l.text);
    setMsg({ tone: "success", text: lines.join(" ") });
  };

  const restart = () => {
    setGame(scenario.build());
    setMode({ kind: "none" });
    setMsg({ tone: "info", text: "Fresh start! The board is back to the beginning." });
    setShowHint(false);
    setResumed(false);
    completedRef.current = false;
  };

  const you = game.players.you;
  const rival = game.players.rival;
  const who = actor(game);
  const yourMove = who === "you" && !game.outcome;
  const name = (iid: string) => getCard(game.cards[iid].cardId).name;
  const types = (iid: string) => attachedEnergyTypes(game, iid);
  const selected = mode.kind === "hand" ? mode.iid : null;
  const selDef = selected ? getCard(game.cards[selected].cardId) : null;
  const inPlay = [...(you.active ? [you.active] : []), ...you.bench];

  const where = (iid: string) => (iid === you.active ? "Active" : "Bench");

  const handActions = (): { label: string; action: Action }[] => {
    if (!selected || !selDef) return [];
    if (selDef.kind === "energy") return inPlay.map((t) => ({ label: `Attach to ${name(t)} (${where(t)})`, action: { type: "attach-energy", energy: selected, target: t } }));
    if (selDef.kind === "pokemon" && selDef.stage === "basic") return [{ label: "Put on your Bench", action: { type: "play-basic", card: selected } }];
    if (selDef.kind === "pokemon") return inPlay.map((t) => ({ label: `Evolve ${name(t)} (${where(t)})`, action: { type: "evolve", card: selected, target: t } }));
    if (selDef.kind === "trainer" && selDef.effect === "switch") return you.bench.map((t) => ({ label: `Play it: switch in ${name(t)}`, action: { type: "play-trainer", card: selected, target: t } }));
    return [{ label: `Play ${selDef.name}`, action: { type: "play-trainer", card: selected } }];
  };

  const activeDef = you.active ? getPokemon(game.cards[you.active].cardId) : null;

  const sideSummary = (p: PlayerId) => {
    const ps = game.players[p];
    return `Deck ${ps.deck.length} · Hand ${ps.hand.length} · Discard ${ps.discard.length}`;
  };

  return (
    <div className="flex flex-col gap-4" data-testid={`board-${scenarioId}`}>
      <Alert variant="warning" className="flex-col gap-1">
        <p className="text-base font-extrabold">Practice scenario — a small part of a regular game</p>
        {!compactIntro && (
          <ul className="list-disc pl-5 text-base">
            {scenario.reduced.map((r) => (
              <li key={r}>{r}</li>
            ))}
            <li>All cards are teaching cards, not official cards.</li>
          </ul>
        )}
        {compactIntro && <p className="text-sm">{scenario.reduced.join(" ")}</p>}
      </Alert>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-secondary px-4 py-3 text-secondary-foreground">
        <p className="text-lg font-extrabold">
          <span className="sr-only">Goal: </span>🎯 {scenario.goal}
        </p>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => setShowHint((v) => !v)} aria-expanded={showHint}>
            <Lightbulb aria-hidden /> Hint
          </Button>
          <Button variant="outline" size="sm" onClick={restart}>
            <RotateCcw aria-hidden /> Restart
          </Button>
        </div>
      </div>
      {resumed && !complete && <p className="text-base text-muted-foreground">Welcome back! We kept your practice board where you left it.</p>}
      {showHint && (
        <Alert variant="info" role="note">
          <Lightbulb aria-hidden />
          <p>{scenario.hint(game)}</p>
        </Alert>
      )}

      {/* Rival side */}
      <section aria-label="Rival's side" className="rounded-2xl border-2 border-red/50 bg-mat-rival p-3">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg font-extrabold">Rival {game.current === "rival" && <span className="ml-1 rounded-full bg-red px-2 py-0.5 text-sm text-white">Their turn</span>}</h3>
          <p className="text-sm font-bold">
            Prize cards left: {rival.prizes.length} · {sideSummary("rival")}
          </p>
        </div>
        <div className="flex flex-wrap items-start gap-4">
          <div>
            <p className="mb-1 text-sm font-bold">Active</p>
            {rival.active ? (
              <BoardCard inst={game.cards[rival.active]} attachedTypes={types(rival.active)} onClick={() => setInspect(rival.active)} label={`Rival's Active ${name(rival.active)}. Look closer.`} />
            ) : (
              <EmptySlot text="Empty" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="mb-1 text-sm font-bold">Bench ({rival.bench.length}/5)</p>
            <div className="flex flex-wrap gap-2">
              {rival.bench.length === 0 && <EmptySlot text="No Bench Pokémon" />}
              {rival.bench.map((b) => (
                <BoardCard key={b} inst={game.cards[b]} attachedTypes={types(b)} onClick={() => setInspect(b)} label={`Rival's Benched ${name(b)}. Look closer.`} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Status + feedback */}
      <div role="status" aria-live="polite" className="min-h-12">
        {game.outcome ? (
          <Alert variant={game.outcome.winner === "you" ? "success" : "info"}>
            <Sparkles aria-hidden />
            <p className="font-bold">
              {game.outcome.winner === "you" ? "You won this practice game! " : "The rival won this practice game. Great try! "}
              {game.outcome.reason === "prizes" ? "All Prize cards were taken." : game.outcome.reason === "no-pokemon" ? "One side had no Pokémon left in play." : "One side couldn't draw a card."}
            </p>
          </Alert>
        ) : msg ? (
          <Alert variant={msg.tone === "warning" ? "warning" : msg.tone === "success" ? "success" : "info"}>
            {msg.tone === "warning" ? <Info aria-hidden /> : <CheckCircle2 aria-hidden />}
            <p className="font-semibold">{msg.text}</p>
          </Alert>
        ) : (
          <p className="text-base text-muted-foreground">Tap a card in your hand, or use the buttons below.</p>
        )}
      </div>

      {/* Rival's move control */}
      {who === "rival" && !game.outcome && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border-2 border-red/50 bg-danger-soft p-3">
          <p className="font-bold">It&apos;s the rival&apos;s move.</p>
          <Button
            variant="destructive"
            onClick={() => {
              const a = rivalNextAction(game);
              if (a) run(a);
            }}
          >
            <StepForward aria-hidden /> See rival&apos;s next move
          </Button>
        </div>
      )}

      {/* Your side */}
      <section aria-label="Your side" className="rounded-2xl border-2 border-primary/50 bg-mat p-3">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg font-extrabold">
            You {game.current === "you" && <span className="ml-1 rounded-full bg-primary px-2 py-0.5 text-sm text-primary-foreground">Your turn {you.turnCount}</span>}
          </h3>
          <p className="text-sm font-bold">{sideSummary("you")}</p>
        </div>
        <div className="flex flex-wrap items-start gap-4">
          <div>
            <p className="mb-1 text-sm font-bold">Active</p>
            {you.active ? <BoardCard inst={game.cards[you.active]} attachedTypes={types(you.active)} onClick={() => setInspect(you.active)} label={`Your Active ${name(you.active)}. Look closer.`} /> : <EmptySlot text="Empty" />}
          </div>
          <div className="min-w-0 flex-1">
            <p className="mb-1 text-sm font-bold">Bench ({you.bench.length}/5)</p>
            <div className="flex flex-wrap gap-2">
              {you.bench.length === 0 && <EmptySlot text="No Bench Pokémon" />}
              {you.bench.map((b) => (
                <BoardCard key={b} inst={game.cards[b]} attachedTypes={types(b)} onClick={() => setInspect(b)} label={`Your Benched ${name(b)}. Look closer.`} />
              ))}
            </div>
          </div>
          <div>
            <p className="mb-1 text-sm font-bold">Your Prize cards ({you.prizes.length})</p>
            <div className="flex flex-wrap gap-2">
              {you.prizes.map((p, i) => {
                const canTake = game.pending?.kind === "take-prize" && game.pending.player === "you";
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => run({ type: "take-prize", prize: p })}
                    className={cn(
                      "flex h-20 w-14 items-center justify-center rounded-lg border-[3px] border-navy bg-[repeating-linear-gradient(135deg,#2457a7,#2457a7_6px,#3f74cf_6px,#3f74cf_12px)] text-xs font-extrabold text-white",
                      canTake && "ring-4 ring-yellow animate-pop",
                    )}
                    aria-label={`Your face-down Prize card ${i + 1}${canTake ? ". Tap to take it." : ""}`}
                  >
                    Prize
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Pending choice for you */}
        {game.pending?.kind === "promote" && game.pending.player === "you" && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <p className="font-bold">Choose your new Active Pokémon:</p>
            {you.bench.map((b) => (
              <Button key={b} onClick={() => run({ type: "promote", card: b })}>
                {name(b)}
              </Button>
            ))}
          </div>
        )}

        {/* Turn controls */}
        {yourMove && !game.pending && (
          <div className="mt-3 flex flex-col gap-3">
            {game.phase === "draw" ? (
              <Button size="lg" variant="secondary" onClick={() => run({ type: "draw" })} className="self-start">
                Draw a card
              </Button>
            ) : (
              <>
                {activeDef && (
                  <div className="flex flex-col gap-2">
                    <p className="text-sm font-bold">{activeDef.name}&apos;s attacks</p>
                    <div className="flex flex-wrap gap-2">
                      {activeDef.attacks.map((a, i) => (
                        <Button key={a.name} onClick={() => run({ type: "attack", attackIndex: i })} aria-label={`Attack with ${a.name}. Costs ${describeCost(a.cost)}. ${a.damage} damage.`}>
                          <span className="flex gap-0.5 rounded-full bg-white/90 px-1 py-0.5">
                            {a.cost.map((t, j) => (
                              <EnergySymbol key={j} type={t} size="sm" />
                            ))}
                          </span>
                          {a.name} · {a.damage}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" onClick={() => setMode(mode.kind === "retreat-pick" || mode.kind === "retreat-discard" ? { kind: "none" } : { kind: "retreat-pick" })} aria-expanded={mode.kind === "retreat-pick" || mode.kind === "retreat-discard"}>
                    Retreat{activeDef ? ` (costs ${activeDef.retreatCost})` : ""}
                  </Button>
                  <Button variant="outline" onClick={() => run({ type: "end-turn" })}>
                    End turn without attacking
                  </Button>
                </div>
                {mode.kind === "retreat-pick" && (
                  <div className="flex flex-col gap-2 rounded-xl border-2 border-border bg-card p-3">
                    <p className="font-bold">Which Benched Pokémon comes in?</p>
                    <div className="flex flex-wrap gap-2">
                      {you.bench.length === 0 && <p>Your Bench is empty, so you can&apos;t retreat.</p>}
                      {you.bench.map((b) => (
                        <Button
                          key={b}
                          variant="secondary"
                          onClick={() => {
                            const att = game.cards[you.active!].attached;
                            const cost = activeDef?.retreatCost ?? 0;
                            if (att.length <= cost) run({ type: "retreat", newActive: b, discard: att });
                            else setMode({ kind: "retreat-discard", newActive: b, chosen: [] });
                          }}
                        >
                          {name(b)}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}
                {mode.kind === "retreat-discard" && you.active && (
                  <fieldset className="flex flex-col gap-2 rounded-xl border-2 border-border bg-card p-3">
                    <legend className="px-1 font-bold">Pick {activeDef?.retreatCost} Energy to discard from {name(you.active)}</legend>
                    <div className="flex flex-wrap gap-2">
                      {game.cards[you.active].attached.map((e) => {
                        const on = mode.chosen.includes(e);
                        return (
                          <Button key={e} variant={on ? "default" : "outline"} aria-pressed={on} onClick={() => setMode({ ...mode, chosen: on ? mode.chosen.filter((x) => x !== e) : [...mode.chosen, e] })}>
                            {name(e)}
                          </Button>
                        );
                      })}
                    </div>
                    <Button className="self-start" onClick={() => run({ type: "retreat", newActive: mode.newActive, discard: mode.chosen })}>
                      Retreat now
                    </Button>
                  </fieldset>
                )}
              </>
            )}
          </div>
        )}
      </section>

      {/* Hand */}
      <section aria-label="Your hand" className="rounded-2xl border-2 border-border bg-card p-3">
        <h3 className="mb-2 text-lg font-extrabold">Your hand ({you.hand.length})</h3>
        <div className="flex flex-wrap gap-2">
          {you.hand.length === 0 && <p className="text-base text-muted-foreground">No cards in your hand.</p>}
          {you.hand.map((h) => (
            <BoardCard
              key={h}
              inst={game.cards[h]}
              attachedTypes={[]}
              selected={selected === h}
              onClick={() => setMode(selected === h ? { kind: "none" } : { kind: "hand", iid: h })}
              label={`${name(h)} in your hand.${selected === h ? " Selected." : " Tap to choose what to do."}`}
            />
          ))}
        </div>
        {selected && selDef && (
          <div className="mt-3 flex flex-col gap-2 rounded-xl border-2 border-yellow bg-accent p-3 text-accent-foreground">
            <p className="font-bold">What should {selDef.name} do?</p>
            <div className="flex flex-wrap gap-2">
              {handActions().map((h) => (
                <Button key={h.label} onClick={() => run(h.action)}>
                  {h.label}
                </Button>
              ))}
              <Button variant="outline" onClick={() => setInspect(selected)}>
                <Eye aria-hidden /> Look closer
              </Button>
              <Button variant="ghost" onClick={() => setMode({ kind: "none" })}>
                Cancel
              </Button>
            </div>
          </div>
        )}
      </section>

      {complete && (
        <section aria-label="Recap" className="animate-pop flex flex-col gap-2 rounded-2xl border-4 border-success bg-success-soft p-4">
          <h3 className="flex items-center gap-2 text-xl font-extrabold text-success">
            <Sparkles aria-hidden /> Goal complete! Awesome work!
          </h3>
          <p className="text-base font-bold">What you practiced, and how it works in a real game:</p>
          <ul className="list-disc pl-5 text-base">
            {scenario.recap.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
          <p className="text-sm">Remember: this was a practice scenario, a small part of a regular game. A regular game uses 60-card decks and 6 Prize cards each, and real card text can change what is allowed.</p>
        </section>
      )}

      <details className="rounded-xl border-2 border-border bg-card p-3">
        <summary className="min-h-12 cursor-pointer content-center text-base font-bold">What happened so far ({game.log.length})</summary>
        <ol className="mt-2 flex list-decimal flex-col gap-1 pl-6 text-base">
          {game.log.map((l) => (
            <li key={l.seq}>{l.text}</li>
          ))}
        </ol>
      </details>

      <details className="rounded-xl border-2 border-border bg-card p-3">
        <summary className="min-h-12 cursor-pointer content-center text-base font-bold">For grown-ups: what this practice includes</summary>
        <div className="mt-2 flex flex-col gap-2 text-base">
          <p>
            <strong>Included:</strong> {scenario.supported.join(", ")}.
          </p>
          <p>
            <strong>Left out:</strong> {scenario.omitted.join(", ")}.
          </p>
          <p>The rival follows a simple script: it draws, attaches 1 Energy to its Active Pokémon if it can, and uses its strongest attack that it can pay for. Every move, yours and the rival&apos;s, is checked by the same rules.</p>
          <RuleRefs refs={scenario.ruleRefs} />
        </div>
      </details>

      <Dialog open={inspect !== null} onOpenChange={(o) => !o && setInspect(null)}>
        <DialogContent>
          {inspect && game.cards[inspect] && (
            <>
              <DialogHeader>
                <DialogTitle>{name(inspect)}</DialogTitle>
                <DialogDescription>{TEACHING_CARD_LABEL}</DialogDescription>
              </DialogHeader>
              <div className="flex justify-center">
                <TeachingCard cardId={game.cards[inspect].cardId} />
              </div>
              {getCard(game.cards[inspect].cardId).kind === "pokemon" && (
                <p className="text-base">
                  Damage: {game.cards[inspect].damage} ({game.cards[inspect].damage / 10} counters). Energy attached: {types(inspect).length ? types(inspect).map((t) => t[0].toUpperCase() + t.slice(1)).join(", ") : "none"}.
                </p>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function EmptySlot({ text }: { text: string }) {
  return <div className="flex h-24 w-32 items-center justify-center rounded-xl border-2 border-dashed border-outline/50 px-2 text-center text-sm text-muted-foreground sm:w-36">{text}</div>;
}
