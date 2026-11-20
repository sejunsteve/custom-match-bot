import type { Game } from "./Game.js";
import { Collection } from "discord.js";

export const VALORANT: Game = {
  id: "valorant",
  name: "VALORANT",
  teamSize: 5,
  maps: ["Abyss", "Ascent", "Bind", "Breeze", "Corrode", "Fracture", "Haven", "Icebox", "Lotus", "Pearl", "Split", "Summit", "Sunset"]
};

export const CS2: Game = {
  id: "cs2",
  name: "Counter-Strike 2",
  teamSize: 5,
  maps: ["Ancient", "Anubis", "Dust II", "Inferno", "Mirage", "Nuke", "Train", "Vertigo"]
};

export const GAMES = new Collection<string, Game>([[VALORANT.id, VALORANT], [CS2.id, CS2]]);
