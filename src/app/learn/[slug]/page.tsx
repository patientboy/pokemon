import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { LESSONS, getLessonBySlug } from "@/content/lessons";
import { LessonPlayer } from "@/components/learn/lesson-player";

export function generateStaticParams() {
  return LESSONS.map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({ params }: PageProps<"/learn/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const l = getLessonBySlug(slug);
  return { title: l ? `Lesson ${l.order}: ${l.title}` : "Lesson" };
}

export default async function LessonPage({ params }: PageProps<"/learn/[slug]">) {
  const { slug } = await params;
  const lesson = getLessonBySlug(slug);
  if (!lesson) notFound();
  return (
    <div className="flex flex-col gap-4">
      <Link href="/learn" className="flex min-h-12 w-fit items-center gap-2 rounded-xl font-bold text-primary underline-offset-4 hover:underline dark:text-yellow">
        <ArrowLeft className="size-5" aria-hidden /> All lessons
      </Link>
      <h1 className="sr-only">
        Lesson {lesson.order}: {lesson.title}
      </h1>
      <LessonPlayer lesson={lesson} />
    </div>
  );
}
