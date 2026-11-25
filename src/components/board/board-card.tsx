"use client";

import { getCard, STAGE_LABELS } from "@/content/cards";
import type { CardInstance, EnergyType } from "@/lib/game/types";
import { EnergySymbol } from "@/components/cards/energy-symbol";
import { CreatureArt } from "@/components/cards/creature-art";
import { cn } from "@/lib/utils";

/** A compact card for the practice board, readable at phone width. */
export function BoardCard({
  inst,
  attachedTypes,
  selected,
  onClick,
  label,
  className,
  highlight,
}: {
  inst: CardInstance;
  attachedTypes: EnergyType[];
  selected?: boolean;
  onClick?: () => void;
  label?: string;
  className?: string;
  highlight?: boolean;
}) {
  const def = getCard(inst.cardId);
  const content = (
    <>
      {label && <span className="sr-only">{label} </span>}
      <span className="absolute top-0 right-0 left-0 rounded-t-[0.6rem] bg-[repeating-linear-gradient(45deg,#fff9e6,#fff9e6_6px,#ffeeb0_6px,#ffeeb0_12px)] text-center text-[0.6rem] font-extrabold tracking-wider text-navy uppercase">
        Teaching card
      </span>
      {def.kind === "pokemon" ? (
        <>
          <span className="mt-3.5 w-full text-sm leading-tight font-extrabold">{def.name}</span>
          <span className="w-full text-xs font-bold">
            HP {Math.max(def.hp - inst.damage, 0)} of {def.hp}
          </span>
          <span className="flex w-full items-center justify-between text-[0.65rem] font-bold">
            <span>{STAGE_LABELS[def.stage]}</span>
            <EnergySymbol type={def.type} size="sm" />
          </span>
          <CreatureArt cardId={def.id} type={def.type} className="my-0.5 h-12 w-full" />
          <span className="flex min-h-6 flex-wrap items-center gap-0.5" aria-label={`${attachedTypes.length} Energy attached`}>
            {attachedTypes.map((t, i) => (
              <EnergySymbol key={i} type={t} size="sm" />
            ))}
            {attachedTypes.length === 0 && <span className="text-[0.65rem] text-navy/70">No Energy</span>}
          </span>
          {inst.damage > 0 && (
            <span className="mt-0.5 flex flex-wrap gap-0.5" aria-label={`${inst.damage / 10} damage counters, ${inst.damage} damage`}>
              {Array.from({ length: inst.damage / 10 }, (_, i) => (
                <span key={i} className="flex size-5 items-center justify-center rounded-full border border-navy bg-red text-[0.55rem] font-extrabold text-white">
                  10
                </span>
              ))}
            </span>
          )}
        </>
      ) : def.kind === "energy" ? (
        <span className="mt-4 flex flex-col items-center gap-1">
          <EnergySymbol type={def.energyType} size="lg" />
          <span className="text-center text-sm font-extrabold">{def.name}</span>
        </span>
      ) : (
        <span className="mt-4 flex flex-col gap-1">
          <span className="w-fit rounded-full bg-blue px-2 text-[0.65rem] font-bold text-white">Trainer · {def.subtype === "tool" ? "Tool" : def.subtype[0].toUpperCase() + def.subtype.slice(1)}</span>
          <span className="text-sm font-extrabold">{def.name}</span>
          <span className="text-[0.7rem] leading-tight">{def.text}</span>
        </span>
      )}
    </>
  );
  const cls = cn(
    "relative flex w-32 shrink-0 flex-col items-start overflow-hidden rounded-xl border-[3px] border-navy bg-white px-2 pb-2 text-left text-navy shadow-[0_3px_0_0_rgba(23,38,74,0.3)] sm:w-36",
    selected && "ring-4 ring-yellow ring-offset-2 ring-offset-background -translate-y-1",
    highlight && "ring-4 ring-primary ring-offset-2 ring-offset-background",
    className,
  );
  if (!onClick) return <div className={cls}>{content}</div>;
  return (
    <button type="button" className={cn(cls, "min-h-12 hover:-translate-y-0.5 transition-transform")} onClick={onClick} aria-pressed={selected}>
      {content}
    </button>
  );
}
