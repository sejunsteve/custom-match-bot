import type { Game } from "./Game.js";
import { pickRandom, shuffle } from "./random.js";
import { UserError } from "@sapphire/framework";

export class Match {
  public readonly teams: [string[], string[]];
  public readonly map: string;
  public readonly channelIds: (string | null)[] = [];
  public status: "preparing" | "active" | "cleanup" = "preparing";

  public constructor(
    public readonly guildId: string,
    public readonly hostId: string,
    public readonly lobbyId: string,
    players: readonly string[],
    public readonly game: Game
  ) {
    if (players.length < 2 || players.length > game.teamSize * 2) {
      throw new UserError({ identifier: "PlayerCount", message: `${game.name} needs 2 to ${game.teamSize * 2} players` });
    }

    if (new Set(players).size !== players.length) throw new Error("Players must be unique");

    const shuffled = shuffle(players);

    // Allowing odd player counts without leaving anyone out
    const middle = Math.ceil(shuffled.length / 2);
    this.teams = [shuffled.slice(0, middle), shuffled.slice(middle)];

    this.map = pickRandom(game.maps);
  }

  public get players() {
    return this.teams.flat();
  }
}
