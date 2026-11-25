/**
 * Official sources used to review the rules taught in this app.
 * See docs/RULE-REVIEW.md for the full review record.
 */
export type SourceId = "rulebook-me05" | "learn-page" | "quick-start";

export type Source = {
  id: SourceId;
  title: string;
  url: string;
  edition: string;
  accessedOn: string;
  note: string;
};

export const ACCESS_DATE = "2026-11-25";

export const SOURCES: Record<SourceId, Source> = {
  "rulebook-me05": {
    id: "rulebook-me05",
    title: "Pokémon Trading Card Game Web Rulebook",
    url: "https://d1i787aglh9bmb.cloudfront.net/assets/img/global/tcg-rulebook/ME05_Web_Rulebook_en.pdf",
    edition: 'Mega Evolution series web rulebook, cover reads "Last updated: July 2026"',
    accessedOn: ACCESS_DATE,
    note: "Linked as “Pokémon TCG Rulebook” from the official Learn to Play page. Page numbers below are the printed page numbers.",
  },
  "learn-page": {
    id: "learn-page",
    title: "Pokémon TCG: Learn to Play",
    url: "https://tcg.pokemon.com/en-us/learn/",
    edition: "Web page",
    accessedOn: ACCESS_DATE,
    note: "Blocked for automated fetching. It was read in a regular browser on the access date.",
  },
  "quick-start": {
    id: "quick-start",
    title: "Pokémon TCG Quick Start Rules",
    url: "https://tcg.pokemon.com/assets/img/learn-to-play/getting-started/quick-start-rules/en-us/quick_start_rulebook.pdf",
    edition: "Quick start guide (PDF)",
    accessedOn: ACCESS_DATE,
    note: "Linked from the Learn to Play page. Listed for parents. Its text was not used for the rule review.",
  },
};
