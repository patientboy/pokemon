import { expect, test } from "@playwright/test";

test("attach and attack scenario: blocked action is explained, goal completes", async ({ page }) => {
  await page.goto("/practice/attach-attack");
  await expect(page.getByText("Practice scenario — a small part of a regular game").first()).toBeVisible();
  await page.getByRole("button", { name: /Bolt Dash/ }).waitFor({ state: "detached" }).catch(() => {});
  await page.getByRole("button", { name: "Draw a card" }).click();
  await page.getByRole("button", { name: /Attack with Bolt Dash/ }).click();
  await expect(page.getByText(/Not yet! Bolt Dash needs 1 Lightning and 1 Colorless/)).toBeVisible();
  await page.getByRole("button", { name: /^Grass Energy in your hand/ }).click();
  await page.getByRole("button", { name: "Attach to Sparkit (Active)" }).click();
  await page.getByRole("button", { name: /^Lightning Energy in your hand/ }).click();
  await page.getByRole("button", { name: "Attach to Sparkit (Active)" }).click();
  await expect(page.getByText(/You can attach just 1 Energy each turn/)).toBeVisible();
  await page.getByRole("button", { name: /Attack with Bolt Dash/ }).click();
  await expect(page.getByText("Goal complete! Awesome work!")).toBeVisible();
  await expect(page.getByText(/this was a practice scenario/)).toBeVisible();
  // The rival moves only when asked.
  await page.getByRole("button", { name: "See rival's next move" }).click();
  await expect(page.getByText(/Rival draws a card/).first()).toBeVisible();
  // Refresh keeps the board.
  await page.reload();
  await expect(page.getByText("Welcome back!")).toHaveCount(0); // completed boards don't show the resume note
  await page.getByRole("button", { name: "Restart" }).click();
  await expect(page.getByRole("button", { name: "Draw a card" })).toBeVisible();
});

test("final walkthrough can be completed through the controls", async ({ page }) => {
  await page.goto("/practice/final-walkthrough");
  await page.getByRole("button", { name: "Draw a card" }).click();
  await page.getByRole("button", { name: /^Voltail in your hand/ }).click();
  await page.getByRole("button", { name: "Evolve Sparkit (Bench)" }).click();
  await page.getByRole("button", { name: /^Lightning Energy in your hand/ }).click();
  await page.getByRole("button", { name: "Attach to Voltail (Bench)" }).click();
  await page.getByRole("button", { name: /^Retreat/ }).click();
  await page.getByRole("button", { name: "Voltail", exact: true }).click();
  await page.getByRole("button", { name: /Attack with Thunder Tail/ }).click();
  await page.getByRole("button", { name: /Your face-down Prize card 1. Tap to take it./ }).click();
  await expect(page.getByText("You won this practice game!")).toBeVisible();
  await expect(page.getByText("Goal complete! Awesome work!")).toBeVisible();
});

test("knock out scenario includes rival promotion", async ({ page }) => {
  await page.goto("/practice/knockout-prize");
  await page.getByRole("button", { name: "Draw a card" }).click();
  await page.getByRole("button", { name: /Attack with Bolt Dash/ }).click();
  await page.getByRole("button", { name: /Prize card 2. Tap to take it./ }).click();
  await page.getByRole("button", { name: "See rival's next move" }).click();
  await expect(page.getByText("Goal complete! Awesome work!")).toBeVisible();
});

test("evolve and retreat scenario explains a blocked evolution", async ({ page }) => {
  await page.goto("/practice/evolve-retreat");
  await page.getByRole("button", { name: "Draw a card" }).click();
  await page.getByRole("button", { name: /^Voltail in your hand/ }).click();
  await page.getByRole("button", { name: "Evolve Leaflet (Active)" }).click();
  await expect(page.getByText(/Voltail evolves from Sparkit, not Leaflet/)).toBeVisible();
  await page.getByRole("button", { name: "Evolve Sparkit (Bench)" }).click();
  await page.getByRole("button", { name: /^Swap Whistle in your hand/ }).click();
  await page.getByRole("button", { name: "Play it: switch in Voltail" }).click();
  await expect(page.getByText("Goal complete! Awesome work!")).toBeVisible();
});
