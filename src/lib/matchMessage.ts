import type { Match } from "./Match.js";
import { Colors, EmbedBuilder } from "discord.js";

export function matchMessage(match: Match) {
  const embed = new EmbedBuilder()
    .setColor(Colors.Aqua)
    .setTitle(`${match.game.name} | ${match.map}`)
    .setDescription(`Host: <@${match.hostId}>\nLobby: <#${match.lobbyId}>\nStatus: ${match.status}`)
    .addFields(
      match.teams.map((team, index) => ({
        name: `Team ${index + 1}`,
        value: `${match.channelIds[index] ? `<#${match.channelIds[index]}>\n` : ""}${team.map((id) => `<@${id}>`).join("\n")}`,
        inline: true
      }))
    );

  return { embeds: [embed], allowedMentions: { parse: [] } };
}
