"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Dices, Home, Search, Settings, Swords } from "lucide-react";
import { useProgress } from "@/lib/progress/provider";
import { PROFILE_LABELS, READING_LABELS, recordingProfiles } from "@/lib/progress/store";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", label: "Home", Icon: Home },
  { href: "/learn", label: "Learn", Icon: BookOpen },
  { href: "/practice", label: "Practice", Icon: Swords },
  { href: "/tabletop", label: "Table", Icon: Dices },
  { href: "/glossary", label: "Words", Icon: Search },
  { href: "/settings", label: "Settings", Icon: Settings },
] as const;

export function SiteHeader() {
  const path = usePathname();
  const { store, ready } = useProgress();
  const who = recordingProfiles(store);
  const whoLabel = store.readingMode === "together" ? (who.length ? who.map((p) => PROFILE_LABELS[p]).join(" + ") : "Choose who's learning") : PROFILE_LABELS[store.selectedProfile];

  return (
    <header className="no-print bg-nav text-nav-foreground border-b-4 border-yellow">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6">
        <Link href="/" className="flex min-h-12 items-center gap-2 rounded-xl text-xl font-extrabold">
          <span aria-hidden className="relative inline-flex size-9 items-center justify-center rounded-lg border-2 border-white bg-yellow text-navy">
            ★
          </span>
          Pokémon Together
        </Link>
        <Link href="/settings" className="flex min-h-12 items-center gap-2 rounded-xl px-3 text-base font-bold hover:bg-white/10" >
          <span className="sr-only">Progress for </span>
          <span className="rounded-full bg-yellow px-3 py-0.5 text-navy">{ready ? whoLabel : "…"}</span>
          <span className="hidden text-white/90 sm:inline">{ready ? `${READING_LABELS[store.readingMode]} reading` : ""}</span>
          <span className="sr-only">. Change in settings.</span>
        </Link>
      </div>
      <nav aria-label="Main" className="mx-auto max-w-6xl px-2 pb-2 sm:px-4">
        <ul className="grid grid-cols-3 gap-1 sm:grid-cols-6">
          {NAV.map(({ href, label, Icon }) => {
            const active = href === "/" ? path === "/" : path.startsWith(href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn("flex min-h-12 items-center justify-center gap-1.5 rounded-xl px-2 text-base font-bold hover:bg-white/10", active && "bg-white text-navy hover:bg-white")}
                >
                  <Icon className="size-5" aria-hidden />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
