import { Droplet, Eye, Flame, Gem, Leaf, Moon, Mountain, Shield, Star, Zap, type LucideIcon } from "lucide-react";
import { ENERGY_LABELS } from "@/content/cards";
import type { EnergyType } from "@/lib/game/types";
import { cn } from "@/lib/utils";

const STYLE: Record<EnergyType, { bg: string; fg: string; Icon: LucideIcon }> = {
  grass: { bg: "#2f8a3e", fg: "#ffffff", Icon: Leaf },
  fire: { bg: "#d2381f", fg: "#ffffff", Icon: Flame },
  water: { bg: "#1f6fc9", fg: "#ffffff", Icon: Droplet },
  lightning: { bg: "#ffcb05", fg: "#17264a", Icon: Zap },
  psychic: { bg: "#8a4bb0", fg: "#ffffff", Icon: Eye },
  fighting: { bg: "#a4532a", fg: "#ffffff", Icon: Mountain },
  darkness: { bg: "#2b2d42", fg: "#ffffff", Icon: Moon },
  metal: { bg: "#6b7a8f", fg: "#ffffff", Icon: Shield },
  dragon: { bg: "#8a7320", fg: "#ffffff", Icon: Gem },
  colorless: { bg: "#e8e4d8", fg: "#17264a", Icon: Star },
};

/** An original, labeled Energy symbol. The type name is always available as text. */
export function EnergySymbol({ type, size = "md", showLabel = false, className }: { type: EnergyType; size?: "sm" | "md" | "lg"; showLabel?: boolean; className?: string }) {
  const { bg, fg, Icon } = STYLE[type];
  const px = size === "sm" ? "size-6" : size === "lg" ? "size-10" : "size-8";
  const icon = size === "sm" ? "size-3.5" : size === "lg" ? "size-6" : "size-4.5";
  return (
    <span className={cn("inline-flex items-center gap-1.5 align-middle", className)}>
      <span
        className={cn("inline-flex shrink-0 items-center justify-center rounded-full border-2 border-navy/80 shadow-sm", px)}
        style={{ background: bg, color: fg }}
        role="img"
        aria-label={`${ENERGY_LABELS[type]} Energy symbol`}
      >
        <Icon className={icon} aria-hidden strokeWidth={2.75} />
      </span>
      {showLabel && <span className="text-sm font-bold">{ENERGY_LABELS[type]}</span>}
    </span>
  );
}

export function energyColor(type: EnergyType) {
  return STYLE[type].bg;
}
