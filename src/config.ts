import { setup } from "@skyra/env-utilities";
import { type ClientOptions, GatewayIntentBits } from "discord.js";

setup();

export const CLIENT_OPTIONS: ClientOptions = {
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildVoiceStates],
  allowedMentions: { parse: [] }
};
