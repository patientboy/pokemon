import type { CardDef, EnergyCardDef, PokemonCardDef, TrainerCardDef, EnergyType } from "@/lib/game/types";

/**
 * Teaching cards. Every card here is invented for this app.
 * None of them is an official Pokémon TCG card, and their numbers are not
 * real card statistics. The UI always labels them "Teaching card".
 */
export const TEACHING_CARD_LABEL = "Teaching card — not an official card";

const pokemon: PokemonCardDef[] = [
  {
    id: "sparkit",
    kind: "pokemon",
    name: "Sparkit",
    stage: "basic",
    hp: 60,
    type: "lightning",
    attacks: [
      { name: "Zap", cost: ["lightning"], damage: 20 },
      { name: "Bolt Dash", cost: ["lightning", "colorless"], damage: 40 },
    ],
    weakness: { type: "fighting", multiplier: 2 },
    retreatCost: 1,
    description: "A small, bouncy teaching Pokémon with a lightning tail.",
  },
  {
    id: "voltail",
    kind: "pokemon",
    name: "Voltail",
    stage: "stage1",
    evolvesFrom: "Sparkit",
    hp: 110,
    type: "lightning",
    attacks: [{ name: "Thunder Tail", cost: ["lightning", "lightning"], damage: 70 }],
    weakness: { type: "fighting", multiplier: 2 },
    retreatCost: 2,
    description: "Sparkit's evolved form, with a big glowing tail.",
  },
  {
    id: "leaflet",
    kind: "pokemon",
    name: "Leaflet",
    stage: "basic",
    hp: 50,
    type: "grass",
    attacks: [{ name: "Leaf Poke", cost: ["grass"], damage: 10 }],
    weakness: { type: "fire", multiplier: 2 },
    retreatCost: 1,
    description: "A sleepy sprout with one big leaf.",
  },
  {
    id: "pebblet",
    kind: "pokemon",
    name: "Pebblet",
    stage: "basic",
    hp: 70,
    type: "fighting",
    attacks: [{ name: "Tiny Tackle", cost: ["colorless"], damage: 10 }],
    weakness: { type: "grass", multiplier: 2 },
    retreatCost: 2,
    description: "A round rock friend who loves to roll.",
  },
  {
    id: "bubbit",
    kind: "pokemon",
    name: "Bubbit",
    stage: "basic",
    hp: 60,
    type: "water",
    attacks: [{ name: "Splash", cost: ["water"], damage: 20 }],
    weakness: { type: "lightning", multiplier: 2 },
    retreatCost: 1,
    description: "A bubble-blowing water friend.",
  },
  {
    id: "cindercub",
    kind: "pokemon",
    name: "Cindercub",
    stage: "basic",
    hp: 70,
    type: "fire",
    attacks: [{ name: "Warm Paw", cost: ["fire", "colorless"], damage: 30 }],
    weakness: { type: "water", multiplier: 2 },
    retreatCost: 1,
    description: "A cozy cub with a glowing ember on its nose.",
  },
];

const energy: EnergyCardDef[] = (["lightning", "grass", "fighting", "fire", "water"] as const).map((t) => ({
  id: `${t}-energy`,
  kind: "energy",
  name: `${t[0].toUpperCase()}${t.slice(1)} Energy`,
  energyType: t,
}));

const trainers: TrainerCardDef[] = [
  { id: "swap-whistle", kind: "trainer", name: "Swap Whistle", subtype: "item", text: "Switch your Active Pokémon with 1 of your Benched Pokémon.", effect: "switch" },
  { id: "pep-talk", kind: "trainer", name: "Coach's Pep Talk", subtype: "supporter", text: "Draw 2 cards.", effect: "draw-2" },
  { id: "sunny-meadow", kind: "trainer", name: "Sunny Meadow", subtype: "stadium", text: "A sunny place to play. (This teaching card has no effect.)", effect: "display-only" },
  { id: "lucky-scarf", kind: "trainer", name: "Lucky Scarf", subtype: "tool", text: "Attach to 1 of your Pokémon. (This teaching card has no effect.)", effect: "display-only" },
];

export const CARDS: Record<string, CardDef> = Object.fromEntries([...pokemon, ...energy, ...trainers].map((c) => [c.id, c]));

export function getCard(id: string): CardDef {
  const c = CARDS[id];
  if (!c) throw new Error(`Unknown teaching card: ${id}`);
  return c;
}

export function getPokemon(id: string): PokemonCardDef {
  const c = getCard(id);
  if (c.kind !== "pokemon") throw new Error(`${id} is not a Pokémon`);
  return c;
}

export const ENERGY_LABELS: Record<EnergyType, string> = {
  grass: "Grass",
  fire: "Fire",
  water: "Water",
  lightning: "Lightning",
  psychic: "Psychic",
  fighting: "Fighting",
  darkness: "Darkness",
  metal: "Metal",
  dragon: "Dragon",
  colorless: "Colorless",
};

export const STAGE_LABELS = { basic: "Basic", stage1: "Stage 1", stage2: "Stage 2" } as const;
export const TRAINER_LABELS = { item: "Item", supporter: "Supporter", stadium: "Stadium", tool: "Pokémon Tool" } as const;
