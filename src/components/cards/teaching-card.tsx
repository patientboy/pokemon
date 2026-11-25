"use client";

import type { ReactNode } from "react";
import { getCard, STAGE_LABELS, TEACHING_CARD_LABEL, TRAINER_LABELS } from "@/content/cards";
import type { CardRegion } from "@/content/types";
import { cn } from "@/lib/utils";
import { CreatureArt } from "./creature-art";
import { EnergySymbol, energyColor } from "./energy-symbol";

export type RegionKey = `${CardRegion}` | `${CardRegion}:${number}`;

type Props = {
  cardId: string;
  className?: string;
  /** When set, card areas become buttons. */
  onRegion?: (region: RegionKey) => void;
  /** Region keys to highlight as correct. */
  found?: RegionKey[];
  /** Region key to mark as a wrong tap. */
  wrong?: RegionKey | null;
  compact?: boolean;
};

const REGION_NAMES: Record<CardRegion, string> = {
  name: "card name",
  hp: "HP",
  type: "Pokémon type",
  stage: "stage",
  "evolves-from": "evolves from",
  "attack-name": "attack name",
  "attack-cost": "attack cost",
  "attack-damage": "attack damage",
  weakness: "Weakness",
  resistance: "Resistance",
  retreat: "Retreat Cost",
};

export function TeachingCard({ cardId, className, onRegion, found = [], wrong, compact }: Props) {
  const card = getCard(cardId);

  const region = (k: RegionKey, children: ReactNode, rc?: string) => {
    const base = k.split(":")[0] as CardRegion;
    const idx = k.split(":")[1];
    const label = REGION_NAMES[base] + (idx !== undefined && card.kind === "pokemon" ? ` of ${card.attacks[Number(idx)]?.name}` : "");
    if (!onRegion) return <span key={k} className={rc}>{children}</span>;
    const isFound = found.includes(k);
    const isWrong = wrong === k;
    return (
      <button
        key={k}
        type="button"
        onClick={() => onRegion(k)}
        aria-label={`${label}${isFound ? " (found)" : ""}`}
        className={cn(
          "rounded-lg outline-offset-1 transition-colors hover:bg-yellow/30 min-h-10 min-w-10 px-1",
          isFound && "bg-success-soft ring-3 ring-success",
          isWrong && "bg-danger-soft ring-3 ring-destructive",
          rc,
        )}
      >
        {children}
      </button>
    );
  };

  const frame = cn(
    "relative flex flex-col overflow-hidden rounded-2xl border-4 border-navy bg-white text-navy shadow-[0_6px_0_0_rgba(23,38,74,0.25)]",
    compact ? "w-44 text-sm" : "w-full max-w-xs",
    className,
  );
  const ribbon = (
    <div className="border-b-2 border-dashed border-navy/60 bg-[repeating-linear-gradient(45deg,#fff9e6,#fff9e6_8px,#ffeeb0_8px,#ffeeb0_16px)] px-3 py-0.5 text-center text-xs font-extrabold tracking-wider uppercase">
      Teaching card
    </div>
  );
  const footer = <p className="mt-auto border-t-2 border-navy/10 px-3 py-1 text-center text-[0.7rem] font-semibold text-navy/80">{TEACHING_CARD_LABEL}</p>;

  if (card.kind === "energy") {
    return (
      <figure className={frame} aria-label={`${card.name}. ${TEACHING_CARD_LABEL}.`}>
        {ribbon}
        <div className="flex flex-col items-center gap-2 px-3 py-4" style={{ background: `${energyColor(card.energyType)}22` }}>
          <EnergySymbol type={card.energyType} size="lg" />
          <span className="text-lg font-extrabold">{card.name}</span>
          <span className="rounded-full bg-navy px-3 py-0.5 text-xs font-bold text-white">Basic Energy</span>
        </div>
        {footer}
      </figure>
    );
  }

  if (card.kind === "trainer") {
    return (
      <figure className={frame} aria-label={`${card.name}, Trainer card, ${TRAINER_LABELS[card.subtype]}. ${TEACHING_CARD_LABEL}.`}>
        {ribbon}
        <div className="flex flex-col gap-2 bg-[#eef3fb] px-3 py-3">
          <span className="w-fit rounded-full bg-blue px-3 py-0.5 text-xs font-bold text-white">Trainer · {TRAINER_LABELS[card.subtype]}</span>
          <span className="text-lg font-extrabold">{card.name}</span>
          <p className="text-sm leading-snug">{card.text}</p>
          {card.subtype === "supporter" && <p className="text-xs font-semibold text-navy/80">Rule: just 1 Supporter each turn.</p>}
          {card.subtype === "stadium" && <p className="text-xs font-semibold text-navy/80">Rule: a Stadium stays in play.</p>}
        </div>
        {footer}
      </figure>
    );
  }

  return (
    <figure className={frame} aria-label={`${card.name}, ${STAGE_LABELS[card.stage]} Pokémon, ${card.hp} HP. ${TEACHING_CARD_LABEL}.`}>
      {ribbon}
      <div className="flex items-start justify-between gap-1 px-2 pt-2">
        <div className="flex flex-col items-start">
          {region("stage", <span className="rounded-full bg-navy px-2 py-0.5 text-[0.7rem] font-bold text-white">{STAGE_LABELS[card.stage]}</span>, "text-left")}
          {card.evolvesFrom && region("evolves-from", <span className="text-[0.7rem] font-semibold">Evolves from {card.evolvesFrom}</span>, "text-left")}
          {region("name", <span className={cn("font-extrabold", compact ? "text-base" : "text-xl")}>{card.name}</span>, "text-left")}
        </div>
        <div className="flex items-center gap-0.5">
          {region(
            "hp",
            <span className="font-extrabold">
              <span className="text-[0.65rem]">HP</span> {card.hp}
            </span>,
          )}
          {region("type", <EnergySymbol type={card.type} size="sm" />)}
        </div>
      </div>
      <div className="mx-2 mt-1 overflow-hidden rounded-xl border-2 border-navy/70" style={{ color: energyColor(card.type) }}>
        <CreatureArt cardId={card.id} type={card.type} className="h-auto w-full" />
      </div>
      <ul className="flex flex-col gap-1 px-2 py-2">
        {card.attacks.map((a, i) => (
          <li key={a.name} className="flex items-center justify-between gap-1 rounded-lg bg-[#f6f1df] px-1 py-0.5">
            {region(
              `attack-cost:${i}`,
              <span className="flex gap-0.5">
                {a.cost.map((t, j) => (
                  <EnergySymbol key={j} type={t} size="sm" />
                ))}
              </span>,
            )}
            {region(`attack-name:${i}`, <span className="font-bold">{a.name}</span>, "grow text-left")}
            {region(`attack-damage:${i}`, <span className="text-lg font-extrabold">{a.damage}</span>)}
          </li>
        ))}
      </ul>
      <div className="flex items-center justify-between gap-1 px-2 pb-1 text-xs font-bold">
        {region(
          "weakness",
          <span className="flex items-center gap-1">
            Weakness {card.weakness ? <EnergySymbol type={card.weakness.type} size="sm" /> : "—"} {card.weakness ? "×2" : ""}
          </span>,
          "text-left",
        )}
        {region(
          "retreat",
          <span className="flex items-center gap-1">
            Retreat
            {card.retreatCost === 0 ? " 0" : Array.from({ length: card.retreatCost }, (_, i) => <EnergySymbol key={i} type="colorless" size="sm" />)}
          </span>,
          "text-right",
        )}
      </div>
      {footer}
    </figure>
  );
}
