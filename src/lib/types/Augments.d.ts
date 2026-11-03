import type { ArrayString } from "@skyra/env-utilities";

declare module "@skyra/env-utilities" {
  interface Env {
    DISCORD_TOKEN: string;
    GUILD_IDS: ArrayString;
  }
}
