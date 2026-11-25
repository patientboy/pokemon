import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ProgressProvider } from "@/lib/progress/provider";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: { default: "Pokémon Together", template: "%s · Pokémon Together" },
  description: "A friendly way for a parent and child to learn the tabletop Pokémon Trading Card Game together. Unofficial fan learning project.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#2457A7" },
    { media: "(prefers-color-scheme: dark)", color: "#0a1226" },
  ],
};

/** Applies the saved theme and motion choice before first paint to avoid a flash. */
const themeScript = `(function(){try{var t=localStorage.getItem("pokemon-together.theme")||"system";var d=t==="dark"||(t==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);if(d)document.documentElement.classList.add("dark");var p=JSON.parse(localStorage.getItem("pokemon-together.progress")||"null");if(p&&p.preferences&&p.preferences.reduceMotion)document.documentElement.dataset.reduceMotion="true";}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-dvh flex-col antialiased">
        <a href="#main" className="sr-only z-50 rounded-xl bg-secondary px-4 py-3 font-bold text-secondary-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
          Skip to main content
        </a>
        <ProgressProvider>
          <SiteHeader />
          <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
            {children}
          </main>
          <SiteFooter />
        </ProgressProvider>
      </body>
    </html>
  );
}
