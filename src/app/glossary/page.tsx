import type { Metadata } from "next";
import { GlossarySearch } from "@/components/glossary-search";

export const metadata: Metadata = { title: "Words to know" };

export default function GlossaryPage() {
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl sm:text-4xl">Words to know</h1>
        <p className="text-lg">Look up any game word. Each one has a short explanation and a note for grown-ups.</p>
      </header>
      <GlossarySearch />
    </div>
  );
}
