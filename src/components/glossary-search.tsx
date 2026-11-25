"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { Search, X } from "lucide-react";
import { searchGlossary } from "@/content/glossary";
import { LESSONS } from "@/content/lessons";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Diagram } from "@/components/learn/diagrams";
import { RuleRefs } from "@/components/learn/text-bits";

export function GlossarySearch() {
  const [q, setQ] = useState("");
  const id = useId();
  const results = searchGlossary(q);
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <label htmlFor={id} className="text-lg font-bold">
          Search words
        </label>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <Input id={id} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Try “Bench” or “Energy”" className="pl-10" autoComplete="off" />
          </div>
          {q && (
            <Button variant="outline" onClick={() => setQ("")}>
              <X aria-hidden /> Clear
            </Button>
          )}
        </div>
        <p role="status" aria-live="polite" className="text-base text-muted-foreground">
          {q ? `${results.length} word${results.length === 1 ? "" : "s"} found` : `${results.length} words`}
        </p>
      </div>
      {results.length === 0 ? (
        <div className="flex flex-col items-start gap-3 rounded-2xl border-2 border-dashed border-outline/50 bg-card p-6">
          <p className="text-lg font-bold">No words match “{q}”.</p>
          <p className="text-base">Check the spelling, or try a shorter word.</p>
          <Button variant="outline" onClick={() => setQ("")}>
            Show all words
          </Button>
        </div>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {results.map((g) => {
            const lesson = LESSONS.find((l) => l.slug === g.lessonSlug);
            return (
              <li key={g.id} id={g.id} className="flex flex-col gap-2 rounded-2xl border-2 border-border bg-card p-4">
                <h2 className="text-xl">{g.term}</h2>
                <p className="text-lg">{g.junior}</p>
                <details className="rounded-xl bg-info-soft p-3">
                  <summary className="min-h-10 cursor-pointer content-center font-bold">For grown-ups</summary>
                  <p className="mt-1 text-base">{g.parent}</p>
                  {g.diagram && g.diagram !== "pokemon-card" && g.diagram !== "evolution" && (
                    <div className="mt-2">
                      <Diagram id={g.diagram} />
                    </div>
                  )}
                  <RuleRefs refs={g.ruleRefs} className="mt-2" />
                </details>
                {lesson && (
                  <Link href={`/learn/${lesson.slug}`} className="min-h-10 w-fit content-center font-bold text-primary underline dark:text-yellow">
                    Learn it: Lesson {lesson.order}, {lesson.title}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
