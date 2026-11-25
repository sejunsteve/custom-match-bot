import { matchMessage } from "../lib/matchMessage.js";
import { ApplyOptions } from "@sapphire/decorators";
import { InteractionHandler, InteractionHandlerTypes } from "@sapphire/framework";
import { MessageFlags, type StringSelectMenuInteraction } from "discord.js";

@ApplyOptions<InteractionHandler.Options>({ interactionHandlerType: InteractionHandlerTypes.SelectMenu })
export class MapBanHandler extends InteractionHandler {
  public override parse(interaction: StringSelectMenuInteraction) {
    if (!interaction.isStringSelectMenu() || !interaction.customId.startsWith("matchBan:")) return this.none();

    return this.some();
  }

  public async run(interaction: StringSelectMenuInteraction) {
    if (!interaction.inGuild()) return;

    const { matches } = this.container;
    const match = matches.get(interaction.guildId);
    if (!match || match.status !== "banning" || interaction.customId !== match.banId) {
      return interaction.reply({ content: "This map selection has expired", flags: MessageFlags.Ephemeral });
    }

    if (interaction.user.id !== match.currentLeader) {
      return interaction.reply({ content: "Only the current leader can ban a map", flags: MessageFlags.Ephemeral });
    }

    // Preventing the interaction from timing out during voice setup
    await interaction.deferUpdate();

    const guild = interaction.guild ?? (await interaction.client.guilds.fetch(interaction.guildId));
    const member = guild.members.cache.get(interaction.user.id) ?? (await guild.members.fetch(interaction.user.id));

    const updated = await matches.ban(member, interaction.customId, interaction.values[0]!);

    return interaction.editReply(matchMessage(updated));
  }
}
