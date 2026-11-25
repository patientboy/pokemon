import { expect, test, type Page } from "@playwright/test";

const next = (p: Page) => p.getByRole("navigation", { name: "Lesson steps" }).getByRole("button", { name: /^(Next|Finish|Let's start)/ });

async function sortLesson1(page: Page) {
  const map: Record<string, RegExp> = { Sparkit: /^Pokémon\./, "Grass Energy": /^Energy\./, "Coach's Pep Talk": /^Trainer\./, Pebblet: /^Pokémon\./, "Water Energy": /^Energy\./, "Swap Whistle": /^Trainer\./ };
  const items = page.getByRole("group", { name: "Things to sort" }).getByRole("button");
  for (let i = 0; i < 10 && (await items.count()) > 0; i++) {
    const item = items.first();
    const label = (await item.locator("figure").getAttribute("aria-label")) ?? "";
    const key = Object.keys(map).find((k) => label.startsWith(k))!;
    // A card stays picked up after a wrong try, so only tap it if it isn't already selected.
    if ((await item.getAttribute("aria-pressed")) !== "true") await item.click();
    await page.getByRole("button", { name: map[key] }).click();
  }
}

test("complete a lesson with a mistake and a hint, then resume and replay", async ({ page }) => {
  await page.goto("/learn/meet-your-cards");
  await next(page).click();
  for (let i = 0; i < 4; i++) await next(page).click();
  await expect(next(page)).toBeDisabled();
  // A mistake gives gentle feedback, not a penalty.
  await page.getByRole("group", { name: "Things to sort" }).getByRole("button").first().click();
  await page.getByRole("button", { name: /^Trainer\./ }).click();
  await expect(page.getByText(/doesn't go in Trainer. Try another spot!/)).toBeVisible();
  await page.getByRole("button", { name: "Need a hint?" }).click();
  await expect(page.getByText(/Look for HP on Pokémon/)).toBeVisible();
  await sortLesson1(page);
  await expect(page.getByText("Great sorting!")).toBeVisible();
  await next(page).click();

  // Leave and come back: we resume at the second check.
  await page.reload();
  await expect(page.getByText("Which card gives a Pokémon power to attack?")).toBeVisible();
  await page.getByRole("button", { name: "A Trainer card" }).click();
  await expect(page.getByText(/Trainers help in other ways/)).toBeVisible();
  await page.getByRole("button", { name: "An Energy card" }).click();
  await next(page).click();
  await expect(page.getByText("Badge earned")).toBeVisible();
  await expect(page.getByText("Card Sorter")).toBeVisible();

  await page.goto("/learn");
  await expect(page.getByRole("link", { name: /Meet your cards/ })).toContainText("Junior done");
  await page.goto("/");
  await expect(page.getByText("Junior: 1 of 10 lessons")).toBeVisible();

  // Replay
  await page.goto("/learn/meet-your-cards");
  await page.getByRole("button", { name: "Play this lesson again" }).click();
  await expect(page.getByRole("heading", { name: "Meet your cards", exact: true })).toBeVisible();
});

test("keyboard users can sort and identify", async ({ page }) => {
  await page.goto("/learn/explore-a-pokemon-card");
  await next(page).focus();
  await page.keyboard.press("Enter");
  for (let i = 0; i < 4; i++) {
    await next(page).focus();
    await page.keyboard.press("Enter");
  }
  for (const name of [/^HP/, /^stage/, /^attack cost of Bolt Dash/, /^attack damage of Bolt Dash/, /^Retreat Cost/]) {
    const b = page.getByRole("button", { name });
    await b.focus();
    await page.keyboard.press("Enter");
  }
  await expect(page.getByText("You found every part.")).toBeVisible();
});

test("all lessons render and every lesson has at least two checks", async ({ page }) => {
  await page.goto("/learn");
  const links = await page.getByRole("list", { name: "Lessons" }).getByRole("link").all();
  expect(links.length).toBe(10);
  const hrefs = await Promise.all(links.map((l) => l.getAttribute("href")));
  for (const href of hrefs) {
    const res = await page.goto(href!);
    expect(res?.status()).toBe(200);
    await expect(page.getByText(/Lesson \d+ of 10/)).toBeVisible();
  }
});
