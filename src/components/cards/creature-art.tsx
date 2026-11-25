import type { EnergyType } from "@/lib/game/types";

/** Original, simple SVG creatures for the teaching cards. No official artwork is used. */
const BODY: Record<string, { body: string; belly: string }> = {
  lightning: { body: "#ffd84d", belly: "#fff3bf" },
  grass: { body: "#7cc36e", belly: "#d6f0cf" },
  fighting: { body: "#b98a63", belly: "#e7cfb7" },
  water: { body: "#6fb6ff", belly: "#d4ebff" },
  fire: { body: "#ff8a5b", belly: "#ffd9c7" },
};

export function CreatureArt({ cardId, type, className }: { cardId: string; type: EnergyType; className?: string }) {
  const c = BODY[type] ?? BODY.lightning;
  const big = cardId === "voltail";
  return (
    <svg viewBox="0 0 120 80" className={className} aria-hidden focusable="false">
      <rect x="0" y="0" width="120" height="80" rx="8" fill="currentColor" opacity="0.08" />
      <circle cx="98" cy="16" r="10" fill="#ffffff" opacity="0.6" />
      <ellipse cx="60" cy="72" rx="34" ry="5" fill="#17264a" opacity="0.15" />
      {type === "lightning" && <path d={big ? "M84 46 L104 24 L98 40 L114 34 L92 60 Z" : "M80 50 L96 34 L92 46 L104 42 L88 60 Z"} fill="#ffcb05" stroke="#17264a" strokeWidth="2.5" strokeLinejoin="round" />}
      {type === "grass" && <path d="M60 22 C 44 2, 30 18, 52 30 C 56 26, 58 24, 60 22 Z" fill="#3c9a45" stroke="#17264a" strokeWidth="2.5" />}
      {type === "fire" && <path d="M60 14 C 54 22, 52 26, 58 30 C 62 26, 66 24, 60 14 Z" fill="#ff5a1f" stroke="#17264a" strokeWidth="2" />}
      {type === "water" && (
        <>
          <circle cx="92" cy="30" r="6" fill="#d4ebff" stroke="#17264a" strokeWidth="2" />
          <circle cx="102" cy="20" r="4" fill="#d4ebff" stroke="#17264a" strokeWidth="2" />
        </>
      )}
      <ellipse cx="60" cy={big ? 46 : 50} rx={big ? 30 : 24} ry={big ? 26 : 20} fill={c.body} stroke="#17264a" strokeWidth="3" />
      {type === "fighting" && (
        <>
          <circle cx="44" cy="36" r="4" fill="#8f6646" />
          <circle cx="74" cy="60" r="3" fill="#8f6646" />
        </>
      )}
      <ellipse cx="60" cy={big ? 56 : 58} rx={big ? 16 : 12} ry={big ? 10 : 8} fill={c.belly} />
      <circle cx="51" cy={big ? 40 : 45} r="4.5" fill="#17264a" />
      <circle cx="69" cy={big ? 40 : 45} r="4.5" fill="#17264a" />
      <circle cx="52.5" cy={big ? 38.5 : 43.5} r="1.5" fill="#fff" />
      <circle cx="70.5" cy={big ? 38.5 : 43.5} r="1.5" fill="#fff" />
      <path d={big ? "M54 48 Q60 53 66 48" : "M55 52 Q60 56 65 52"} stroke="#17264a" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <circle cx="45" cy={big ? 47 : 51} r="3" fill="#ff7b9c" opacity="0.7" />
      <circle cx="75" cy={big ? 47 : 51} r="3" fill="#ff7b9c" opacity="0.7" />
    </svg>
  );
}
