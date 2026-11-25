import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

for (const path of ["/", "/learn", "/learn/explore-a-pokemon-card", "/practice/attach-attack", "/tabletop", "/glossary", "/settings", "/sources"]) {
  test(`automated accessibility checks: ${path}`, async ({ page }) => {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    const summary = results.violations.map((v) => `${v.id}: ${v.nodes.length} (${v.nodes.slice(0, 2).map((n) => n.target.join(" ")).join(" | ")})`);
    expect(summary).toEqual([]);
  });
}

test("dark mode passes automated contrast checks on home and a lesson", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  for (const path of ["/", "/learn/power-up-an-attack", "/practice/attach-attack"]) {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    const results = await new AxeBuilder({ page }).withTags(["wcag2aa"]).analyze();
    expect(results.violations.map((v) => `${path} ${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")}`)).toEqual([]);
  }
});

test("reduced motion stops animations", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const dur = await page.evaluate(() => {
    const el = document.querySelector(".animate-float");
    return el ? getComputedStyle(el).animationDuration : "none";
  });
  expect(["none", "1e-05s", "0.00001s"]).toContain(dur);
});
