import type { Metadata } from "next";
import { TabletopHelper } from "@/components/tabletop/tabletop-helper";

export const metadata: Metadata = { title: "Play with real cards" };

export default function TabletopPage() {
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl sm:text-4xl">Play with real cards</h1>
        <p className="text-lg">Keep this open next to your cards. It helps you remember whose turn it is, what you&apos;ve done, and how many Prize cards are left.</p>
      </header>
      <TabletopHelper />
      <section className="print-only">
        <h2>Pokémon TCG turn reference</h2>
        <ol>
          <li>Draw a card.</li>
          <li>Any order: Basic Pokémon to Bench (up to 5) · Evolve · Attach 1 Energy · Trainers (1 Supporter, 1 Stadium) · Retreat once · Abilities.</li>
          <li>Attack. Your turn ends.</li>
          <li>Pokémon Checkup between turns.</li>
        </ol>
        <p>Going first: no attack and no Supporter on your first turn. Nobody evolves on their own first turn.</p>
        <p>Win: take all your Prize cards, or your opponent has no Pokémon in play, or your opponent can&apos;t draw at the start of their turn.</p>
        <p>Card text can change these rules. Unofficial fan learning aid; source: official Pokémon TCG Web Rulebook (July 2026).</p>
      </section>
    </div>
  );
}
