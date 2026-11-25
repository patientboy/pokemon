import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getScenario, LISTED_SCENARIOS } from "@/content/scenarios";
import { PracticeRunner } from "@/components/board/practice-runner";

export function generateStaticParams() {
  return LISTED_SCENARIOS.map((s) => ({ id: s.id }));
}

export async function generateMetadata({ params }: PageProps<"/practice/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: getScenario(id)?.title ?? "Practice" };
}

export default async function ScenarioPage({ params }: PageProps<"/practice/[id]">) {
  const { id } = await params;
  const s = getScenario(id);
  if (!s || !s.listed) notFound();
  return (
    <div className="flex flex-col gap-4">
      <Link href="/practice" className="flex min-h-12 w-fit items-center gap-2 rounded-xl font-bold text-primary underline-offset-4 hover:underline dark:text-yellow">
        <ArrowLeft className="size-5" aria-hidden /> All practice
      </Link>
      <h1 className="text-3xl sm:text-4xl">{s.title}</h1>
      <PracticeRunner scenarioId={s.id} />
    </div>
  );
}
