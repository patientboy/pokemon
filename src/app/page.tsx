import { HomeHero } from "@/components/home/home-hero";
import { TeachingCard } from "@/components/cards/teaching-card";

export default function HomePage() {
  return (
    <div className="flex flex-col gap-10">
      <HomeHero />
      <section aria-labelledby="how" className="grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
        <div className="flex flex-col gap-3">
          <h2 id="how" className="text-2xl sm:text-3xl">
            How it works
          </h2>
          <ol className="flex flex-col gap-3 text-lg">
            <li className="flex gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary font-extrabold text-secondary-foreground">1</span>
              <span>
                <strong>Learn</strong> one idea at a time in 10 short lessons.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary font-extrabold text-secondary-foreground">2</span>
              <span>
                <strong>Practice</strong> on a small, friendly board where every move is checked.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary font-extrabold text-secondary-foreground">3</span>
              <span>
                <strong>Play with real cards</strong> using the table helper: turn checklist, Prize counters, and a coin flip.
              </span>
            </li>
          </ol>
          <p className="text-base text-muted-foreground">Junior mode keeps words short. Parent mode adds the details. Learn Together shows both.</p>
        </div>
        <div className="flex justify-center">
          <TeachingCard cardId="sparkit" className="rotate-2" />
        </div>
      </section>
    </div>
  );
}
