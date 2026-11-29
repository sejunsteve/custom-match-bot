import type { Game } from "./Game.js";
import { pickRandom, shuffle } from "./random.js";
import { UserError } from "@sapphire/framework";
import type { Message } from "discord.js";
import { randomUUID } from "node:crypto";

export class Match {
  public readonly id = randomUUID();
  public readonly teams: [string[], string[]];
  public readonly leaders: [string, string];
  public readonly bannedMaps: string[] = [];
  public map: string | null;
  public message: Message | null = null;
  public readonly channelIds: (string | null)[] = [];
  public status: "banning" | "preparing" | "active" | "cleanup" | "ended" = "preparing";

  public constructor(
    public readonly guildId: string,
    public readonly hostId: string,
    public readonly lobbyId: string,
    players: readonly string[],
    public readonly game: Game,
    public readonly banMaps = false
  ) {
    if (players.length < 2 || players.length > game.teamSize * 2) {
      throw new UserError({ identifier: "PlayerCount", message: `${game.name} needs 2 to ${game.teamSize * 2} players` });
    }

    if (new Set(players).size !== players.length) throw new Error("Players must be unique");

    const shuffled = shuffle(players);

    // Allowing odd player counts without leaving anyone out
    const middle = Math.ceil(shuffled.length / 2);
    this.teams = [shuffled.slice(0, middle), shuffled.slice(middle)];
    this.leaders = [this.teams[0][0]!, this.teams[1][0]!];

    this.map = banMaps && game.maps.length > 1 ? null : pickRandom(game.maps);
    if (!this.map) this.status = "banning";
  }

  public banMap(userId: string, map: string) {
    if (this.status !== "banning") throw new UserError({ identifier: "BansClosed", message: "Map bans are closed" });
    if (userId !== this.currentLeader) throw new UserError({ identifier: "LeaderTurn", message: "Only the current leader can ban a map" });
    if (!this.remainingMaps.includes(map)) throw new UserError({ identifier: "MapUnavailable", message: "Map is unavailable" });

    this.bannedMaps.push(map);
    if (this.bannedMaps.length === 2 || this.remainingMaps.length === 1) {
      this.map = pickRandom(this.remainingMaps);
      this.status = "preparing";
    }
  }

  public get remainingMaps() {
    return this.game.maps.filter((map) => !this.bannedMaps.includes(map));
  }

  public get currentLeader() {
    return this.leaders[this.bannedMaps.length % 2]!;
  }

  public get banId() {
    return `matchBan:${this.id}:${this.bannedMaps.length}`;
  }

  public get players() {
    return this.teams.flat();
  }
}
