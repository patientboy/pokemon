import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="no-print mt-8 border-t-2 border-border bg-card">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-base text-muted-foreground sm:px-6">
        <p>
          <strong className="text-foreground">Pokémon Together</strong> is an unofficial fan learning project. It is not made, endorsed, or sponsored by The Pokémon Company, Nintendo, Creatures, or GAME FREAK. Pokémon and the Pokémon Trading Card Game belong to their respective owners.
        </p>
        <p>
          The cards in this app are invented teaching cards. Rules are explained in our own words.{" "}
          <Link href="/sources" className="font-bold text-primary underline dark:text-yellow">
            Rules &amp; sources, and parent resources
          </Link>
        </p>
        <p>No accounts, ads, or tracking. Progress is saved only in this browser.</p>
      </div>
    </footer>
  );
}
