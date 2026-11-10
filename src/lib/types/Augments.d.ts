import type { MatchManager } from "../MatchManager.js";
import type { ArrayString } from "@skyra/env-utilities";

declare module "@skyra/env-utilities" {
  interface Env {
    DISCORD_TOKEN: string;
    GUILD_IDS: ArrayString;
  }
}

declare module "@sapphire/pieces" {
  interface Container {
    matches: MatchManager;
  }
}
