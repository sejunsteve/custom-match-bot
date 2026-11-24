import type { Match } from "./Match.js";
import { ActionRowBuilder, Colors, EmbedBuilder, StringSelectMenuBuilder } from "discord.js";

export function matchMessage(match: Match, controls = true) {
  const embed = new EmbedBuilder()
    .setColor(Colors.Aqua)
    .setTitle(`${match.game.name} | ${match.map ?? "Map bans"}`)
    .setDescription(
      `Host: <@${match.hostId}>\nLobby: <#${match.lobbyId}>\nStatus: ${match.status}` +
        (match.status === "banning" ? `\nTurn: <@${match.currentLeader}>` : "") +
        (match.bannedMaps.length ? `\nBanned: ${match.bannedMaps.join(", ")}` : "")
    )
    .addFields(
      match.teams.map((team, index) => ({
        name: `Team ${index + 1}`,
        value:
          (match.channelIds[index] ? `<#${match.channelIds[index]}>\n` : "") +
          team.map((id) => `<@${id}>${match.banMaps && id === match.leaders[index] ? " (leader)" : ""}`).join("\n"),
        inline: true
      }))
    );

  // Whole component replies to prevent creating another active ban menu
  const components: ActionRowBuilder<StringSelectMenuBuilder>[] = [];

  if (controls && match.status === "banning") {
    const menu = new StringSelectMenuBuilder()
      .setCustomId(match.banId)
      .setPlaceholder("Ban a map")
      .addOptions(match.remainingMaps.map((map) => ({ label: map, value: map })));
    components.push(new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(menu));
  }

  return { embeds: [embed], components, allowedMentions: { parse: [] } };
}
