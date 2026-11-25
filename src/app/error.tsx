"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="flex flex-col items-start gap-4">
      <h1 className="text-3xl">Oops, something went wrong</h1>
      <p className="text-lg">That wasn&apos;t your fault. Try again, or go back home. Your saved progress is still in this browser.</p>
      <div className="flex flex-wrap gap-3">
        <Button size="lg" onClick={() => reset()}>
          Try again
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/">Go home</Link>
        </Button>
      </div>
    </div>
  );
}
