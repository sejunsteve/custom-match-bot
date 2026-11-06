import { ApplicationCommandRegistries, RegisterBehavior } from "@sapphire/framework";
import { envParseArray, setup } from "@skyra/env-utilities";
import { type ClientOptions, GatewayIntentBits } from "discord.js";

setup();

export const CLIENT_OPTIONS: ClientOptions = {
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildVoiceStates],
  allowedMentions: { parse: [] }
};

const guildIds = envParseArray("GUILD_IDS", []);

ApplicationCommandRegistries.setDefaultBehaviorWhenNotIdentical(RegisterBehavior.BulkOverwrite);
ApplicationCommandRegistries.setDefaultGuildIds(guildIds);
