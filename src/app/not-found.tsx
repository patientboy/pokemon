import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex flex-col items-start gap-4">
      <h1 className="text-3xl">We couldn&apos;t find that page</h1>
      <p className="text-lg">Maybe it wandered off to the Bench. Let&apos;s go back to the start.</p>
      <Button asChild size="lg">
        <Link href="/">Go home</Link>
      </Button>
    </div>
  );
}
