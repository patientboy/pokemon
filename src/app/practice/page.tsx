import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { LISTED_SCENARIOS } from "@/content/scenarios";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";

export const metadata: Metadata = { title: "Practice" };

export default function PracticePage() {
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl sm:text-4xl">Practice together</h1>
        <p className="text-lg">Try real game moves on a small practice board. Every move is checked, and the rival follows a simple script.</p>
      </header>
      <Alert variant="warning">
        <p>
          <strong>Practice scenario — a small part of a regular game.</strong> Each one uses teaching cards, fewer Prize cards, and starts in the middle of a game.
        </p>
      </Alert>
      <ul className="grid gap-4 md:grid-cols-2">
        {LISTED_SCENARIOS.map((s, i) => (
          <li key={s.id}>
            <Card className="h-full">
              <CardHeader>
                <p className="text-sm font-bold text-muted-foreground">{i < 3 ? `Scenario ${i + 1}` : "Final walkthrough"}</p>
                <CardTitle className="text-2xl">{s.title}</CardTitle>
                <CardDescription className="text-lg">{s.goal}</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="list-disc pl-5 text-base">
                  {s.reduced.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter className="mt-auto">
                <Button asChild>
                  <Link href={`/practice/${s.id}`}>
                    Start <ArrowRight aria-hidden />
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  );
}
