import type { Metadata } from "next";
import { ExternalLink } from "lucide-react";
import { RULES } from "@/content/rules";
import { SOURCES } from "@/content/sources";
import { Alert } from "@/components/ui/alert";

export const metadata: Metadata = { title: "Rules & sources" };

const LIMITS = [
  "The practice boards use invented teaching cards, fewer Prize cards, and start in the middle of a game.",
  "Simulated: drawing, Benching Basics, evolving, attaching 1 Energy per turn, matching Energy costs, attacking, Weakness, Knock Outs, taking Prizes, choosing a new Active Pokémon, retreating, one switching Item, one draw Supporter, first-turn limits, and the three ways to win.",
  "Not simulated: Special Conditions, Abilities, Stadium and Pokémon Tool effects, Resistance, Stage 2, Pokémon ex, mulligans, and any real card text.",
  "The table helper is a set of reminders and counters. It does not check your real cards or decide who wins.",
];

export default function SourcesPage() {
  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl sm:text-4xl">Rules &amp; sources</h1>
        <p className="text-lg">For grown-ups: where each rule in this app comes from, what the practice leaves out, and official places to learn more.</p>
      </header>

      <section aria-labelledby="resources" className="flex flex-col gap-3">
        <h2 id="resources" className="text-2xl">
          Parent resources
        </h2>
        <Alert variant="warning">
          <p>
            <strong>These links leave this app</strong> and open official Pokémon websites. Those sites have their own content, links, and privacy practices.
          </p>
        </Alert>
        <ul className="flex flex-col gap-3">
          {Object.values(SOURCES).map((s) => (
            <li key={s.id} className="rounded-2xl border-2 border-border bg-card p-4">
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="flex min-h-12 items-center gap-2 text-lg font-bold text-primary underline dark:text-yellow">
                {s.title} <ExternalLink className="size-5" aria-hidden />
                <span className="sr-only">(opens a new tab and leaves this app)</span>
              </a>
              <p className="text-base">{s.edition}. Checked on {s.accessedOn}.</p>
              <p className="text-sm text-muted-foreground">{s.note}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="limits" className="flex flex-col gap-3">
        <h2 id="limits" className="text-2xl">
          What the practice includes and leaves out
        </h2>
        <ul className="list-disc pl-6 text-base">
          {LIMITS.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
        <p className="text-base">Real card text can change the general rules. When a card says something different, follow the card.</p>
      </section>

      <section aria-labelledby="rules" className="flex flex-col gap-3">
        <h2 id="rules" className="text-2xl">
          Every rule we teach
        </h2>
        <p className="text-base">Each rule below is written in our own words. Page numbers are the printed page numbers in the July 2026 web rulebook.</p>
        <ul className="flex flex-col gap-2">
          {Object.values(RULES).map((r) => (
            <li key={r.id} id={`rule-${r.id}`} className="scroll-mt-24 rounded-xl border-2 border-border bg-card p-3 target:border-primary target:bg-info-soft">
              <p className="text-base font-semibold">{r.claim}</p>
              <p className="text-sm text-muted-foreground">
                Source: {SOURCES[r.sourceId].title}, {r.section}.{r.exceptions ? ` Exceptions: ${r.exceptions}` : ""}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="about" className="flex flex-col gap-2">
        <h2 id="about" className="text-2xl">
          About this app
        </h2>
        <p className="text-base">Pokémon Together is an unofficial fan learning project. Pokémon and the Pokémon Trading Card Game belong to their respective owners. All artwork in this app is original and simple, and every card is an invented teaching card.</p>
      </section>
    </div>
  );
}
