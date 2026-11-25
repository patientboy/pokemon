import type { ReactNode } from "react";
import { ArrowDown, ArrowRight, Coins, Hand, Layers, Sparkles, Swords, Trophy } from "lucide-react";
import type { DiagramId } from "@/content/types";
import { EnergySymbol } from "@/components/cards/energy-symbol";
import { TeachingCard } from "@/components/cards/teaching-card";
import { cn } from "@/lib/utils";

const Tile = ({ title, children, className }: { title: string; children?: ReactNode; className?: string }) => (
  <div className={cn("flex flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-outline/60 bg-card p-3 text-center", className)}>
    <span className="text-base font-extrabold">{title}</span>
    {children && <span className="text-sm text-muted-foreground">{children}</span>}
  </div>
);

export function PlayAreaDiagram({ className }: { className?: string }) {
  return (
    <figure className={cn("rounded-2xl border-2 border-outline bg-mat p-3", className)} aria-label="Your side of the play area">
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        <Tile title="Prize cards" className="row-span-2 sm:row-span-2">
          6 face down
        </Tile>
        <Tile title="Active Spot" className="col-span-2 border-solid border-red bg-danger-soft sm:col-span-2">
          1 battling Pokémon
        </Tile>
        <Tile title="Deck">face-down pile</Tile>
        <Tile title="Bench" className="col-span-2 sm:col-span-2">
          up to 5 Pokémon
        </Tile>
        <Tile title="Discard pile">used cards</Tile>
        <Tile title="Hand" className="col-span-3 sm:col-span-4">
          the cards you hold (keep them secret!)
        </Tile>
      </div>
    </figure>
  );
}

export function Diagram({ id }: { id: DiagramId }) {
  switch (id) {
    case "play-area":
      return <PlayAreaDiagram />;
    case "card-types":
      return (
        <div className="grid grid-cols-3 gap-2">
          <Tile title="Pokémon">battle</Tile>
          <Tile title="Energy">power attacks</Tile>
          <Tile title="Trainer">help you</Tile>
        </div>
      );
    case "pokemon-card":
      return <TeachingCard cardId="sparkit" />;
    case "setup":
      return (
        <ol className="grid gap-2 sm:grid-cols-3" aria-label="Setup steps">
          {[
            ["Flip a coin", Coins],
            ["Shuffle, draw 7", Hand],
            ["Basic Pokémon face down", Layers],
            ["Up to 5 on the Bench", Layers],
            ["6 Prize cards face down", Layers],
            ["Flip up and play!", Sparkles],
          ].map(([label, Icon], i) => {
            const I = Icon as typeof Coins;
            return (
              <li key={i} className="flex items-center gap-3 rounded-xl border-2 border-border bg-card p-3 font-bold">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground">{i + 1}</span>
                <I className="size-5 shrink-0" aria-hidden />
                {label as string}
              </li>
            );
          })}
        </ol>
      );
    case "turn":
      return (
        <ol className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center" aria-label="Parts of a turn">
          {[
            ["1. Draw", "Take the top card of your deck."],
            ["2. Do things", "Bench, evolve, 1 Energy, Trainers, retreat."],
            ["3. Attack", "Then your turn ends."],
          ].map(([t, d], i) => (
            <li key={t} className="contents">
              <div className={cn("flex flex-1 flex-col gap-1 rounded-xl border-2 p-3", i === 2 ? "border-red bg-danger-soft" : "border-primary/50 bg-info-soft")}>
                <span className="text-lg font-extrabold">{t}</span>
                <span className="text-base">{d}</span>
              </div>
              {i < 2 && (
                <>
                  <ArrowRight className="hidden size-6 shrink-0 self-center sm:block" aria-hidden />
                  <ArrowDown className="size-6 shrink-0 self-center sm:hidden" aria-hidden />
                </>
              )}
            </li>
          ))}
        </ol>
      );
    case "energy":
      return (
        <div className="flex flex-col gap-3 rounded-2xl border-2 border-border bg-card p-4">
          <p className="font-bold">Bolt Dash costs:</p>
          <div className="flex flex-wrap items-center gap-3">
            <EnergySymbol type="lightning" size="lg" showLabel />
            <span className="text-2xl font-extrabold">+</span>
            <EnergySymbol type="colorless" size="lg" showLabel />
            <span className="text-base">(any type)</span>
          </div>
          <p className="font-bold">These Energy pay for it:</p>
          <div className="flex flex-wrap items-center gap-3">
            <EnergySymbol type="lightning" size="lg" showLabel />
            <span className="text-2xl font-extrabold">+</span>
            <EnergySymbol type="grass" size="lg" showLabel />
            <span className="text-base font-bold text-success">✓ works</span>
          </div>
        </div>
      );
    case "damage":
      return (
        <div className="flex flex-col gap-2 rounded-2xl border-2 border-border bg-card p-4" aria-label="5 damage counters equal 50 damage">
          <div className="flex flex-wrap gap-2">
            {[10, 20, 30, 40, 50].map((n) => (
              <span key={n} className="flex size-12 items-center justify-center rounded-full border-2 border-navy bg-red text-sm font-extrabold text-white">
                10
              </span>
            ))}
          </div>
          <p className="text-lg font-bold">5 counters × 10 = 50 damage. A 50 HP Pokémon is Knocked Out!</p>
        </div>
      );
    case "evolution":
      return (
        <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <TeachingCard cardId="sparkit" compact />
          <ArrowRight className="hidden size-8 sm:block" aria-hidden />
          <ArrowDown className="size-8 sm:hidden" aria-hidden />
          <TeachingCard cardId="voltail" compact />
        </div>
      );
    case "trainers":
      return (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Tile title="Item">as many as you like</Tile>
          <Tile title="Supporter">just 1 each turn</Tile>
          <Tile title="Stadium">stays in play</Tile>
          <Tile title="Pokémon Tool">attaches to a Pokémon</Tile>
        </div>
      );
    case "win":
      return (
        <div className="grid gap-2 sm:grid-cols-3">
          <Tile title="Take all your Prize cards" className="border-solid border-yellow">
            <Trophy className="mx-auto size-6" aria-hidden />
          </Tile>
          <Tile title="Rival has no Pokémon in play" className="border-solid border-yellow">
            <Swords className="mx-auto size-6" aria-hidden />
          </Tile>
          <Tile title="Rival can't draw at the start of their turn" className="border-solid border-yellow">
            <Layers className="mx-auto size-6" aria-hidden />
          </Tile>
        </div>
      );
  }
}
