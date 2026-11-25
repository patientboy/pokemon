import { expect, test } from "@playwright/test";

test("profiles stay separate, Learn Together records only chosen people, reset is targeted", async ({ page }) => {
  await page.goto("/settings");
  await page.getByRole("radio", { name: /Parent/ }).first().click();
  await page.goto("/learn/meet-your-cards");
  const store = { schemaVersion: 1 };
  void store;
  // Finish lesson 1 quickly through progress: use the second check after resuming from storage.
  await page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem("pokemon-together.progress")!);
    s.profiles.parent.lessons.l01 = { lessonId: "l01", checkpointId: "l01-c2", completedCheckIds: ["l01-c1"] };
    localStorage.setItem("pokemon-together.progress", JSON.stringify(s));
  });
  await page.reload();
  await page.getByRole("button", { name: "An Energy card" }).click();
  await page.getByRole("navigation", { name: "Lesson steps" }).getByRole("button", { name: /Finish/ }).click();
  await expect(page.getByText("Badge earned")).toBeVisible();

  await page.goto("/");
  await expect(page.getByText("Parent: 1 of 10 lessons")).toBeVisible();
  await page.goto("/settings");
  await page.getByRole("radio", { name: /Junior/ }).first().click();
  await page.goto("/");
  await expect(page.getByText("Junior: 0 of 10 lessons")).toBeVisible();

  // Learn Together: nobody is recorded until chosen.
  await page.getByRole("button", { name: "Learn Together" }).click();
  await expect(page.getByText(/nobody yet/)).toBeVisible();
  await page.goto("/learn/meet-your-cards");
  await expect(page.getByText("Tick who is learning to save progress.")).toBeVisible();
  await page.getByRole("checkbox", { name: "Junior" }).click();
  await expect(page.getByText("Tick who is learning to save progress.")).toHaveCount(0);

  // Targeted reset
  await page.goto("/settings");
  await page.getByRole("button", { name: "Reset Junior progress" }).click();
  await page.getByRole("button", { name: "Reset Junior" }).click();
  await expect(page.getByText(/Parent \(1 of 10 lessons\)/)).toBeVisible();
  await expect(page.getByText("Saved on this device and browser.", { exact: false })).toBeVisible();
});

test("corrupted storage does not crash the app", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.setItem("pokemon-together.progress", "{broken"));
  await page.reload();
  await expect(page.getByRole("heading", { name: /learn to play, together/ })).toBeVisible();
  await page.evaluate(() => localStorage.setItem("pokemon-together.progress", JSON.stringify({ schemaVersion: 99 })));
  await page.goto("/settings");
  await expect(page.getByText(/newer version of this app/)).toBeVisible();
});

test("unavailable storage shows a calm message", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", { get() { throw new Error("blocked"); } });
  });
  await page.goto("/settings");
  await expect(page.getByText(/Progress will not be saved in this browser/)).toBeVisible();
  await page.goto("/learn/meet-your-cards");
  await expect(page.getByText("Progress will not be saved in this browser, but you can still learn.")).toBeVisible();
});

test("tabletop helper: first player, reminders, turn change, counters, undo, coin, reset", async ({ page }) => {
  await page.goto("/tabletop");
  await page.getByRole("button", { name: "Player 2 goes first" }).click();
  await expect(page.getByText(/Going-first reminder/)).toBeVisible();
  await page.getByRole("checkbox", { name: "Attached 1 Energy from my hand" }).click();
  await expect(page.getByRole("checkbox", { name: "Attached 1 Energy from my hand" })).toBeChecked();
  await page.getByRole("button", { name: /End turn: switch to Player 1/ }).click();
  await page.getByRole("button", { name: "Yes, switch turns" }).click();
  await expect(page.getByRole("heading", { name: /Player 1's turn/ })).toBeVisible();
  await expect(page.getByRole("checkbox", { name: "Attached 1 Energy from my hand" })).not.toBeChecked();
  await expect(page.getByText(/Going-first reminder/)).toHaveCount(0);

  const minus = page.getByRole("button", { name: "Player 1 took a Prize card: one fewer remaining" });
  await minus.click();
  await expect(page.getByLabel("Player 1 remaining Prize cards")).toHaveText("5");
  await page.getByRole("button", { name: "Undo last change" }).click();
  await expect(page.getByLabel("Player 1 remaining Prize cards")).toHaveText("6");
  for (let i = 0; i < 6; i++) await minus.click();
  await expect(minus).toBeDisabled();
  await expect(page.getByText(/shows 0 Prize cards left/)).toBeVisible();

  await page.getByRole("button", { name: "Flip the coin" }).click();
  await expect(page.getByText(/^(Heads|Tails)$/)).toBeVisible();
  const coin = await page.getByText(/^(Heads|Tails)$/).innerText();
  await page.reload();
  await expect(page.getByText(coin, { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "New game" }).click();
  await page.getByRole("button", { name: "Yes, reset" }).click();
  await expect(page.getByLabel("Player 1 remaining Prize cards")).toHaveText("6");

  await page.emulateMedia({ media: "print" });
  await expect(page.getByText("Pokémon TCG turn reference")).toBeVisible();
});

test("glossary search, empty state and clear", async ({ page }) => {
  await page.goto("/glossary");
  await page.getByLabel("Search words").fill("bench");
  await expect(page.getByRole("heading", { name: "Bench" })).toBeVisible();
  await page.getByLabel("Search words").fill("zzzz");
  await expect(page.getByText("No words match “zzzz”.")).toBeVisible();
  await page.getByRole("button", { name: "Clear" }).click();
  await expect(page.getByText(/2\d words|3\d words/)).toBeVisible();
});

test("every route loads directly", async ({ page }) => {
  for (const path of ["/", "/learn", "/learn/put-it-together", "/practice", "/practice/evolve-retreat", "/tabletop", "/glossary", "/settings", "/sources"]) {
    const res = await page.goto(path);
    expect(res?.status(), path).toBe(200);
  }
  // With Cache Components the prerendered shell may stream first, so Next.js can send 200
  // and mark the page noindex instead of 404 (see Next.js docs: loading.js "Status codes").
  const res = await page.goto("/learn/not-a-lesson");
  expect([200, 404]).toContain(res?.status());
  await expect(page.getByText("We couldn't find that page")).toBeVisible();
});
