import type { Metadata } from "next";
import { LearningPath } from "@/components/learn/learning-path";

export const metadata: Metadata = { title: "Learn" };

export default function LearnPage() {
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl sm:text-4xl">Your learning path</h1>
        <p className="text-lg">10 short lessons. Every lesson is open, so you can play them in any order. We&apos;ll suggest the next one.</p>
      </header>
      <LearningPath />
    </div>
  );
}
