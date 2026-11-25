import { matchMessage } from "../lib/matchMessage.js";
import { type InteractionHandlerError, Listener, UserError } from "@sapphire/framework";
import { MessageFlags } from "discord.js";

export class InteractionHandlerErrorListener extends Listener {
  public async run(error: Error, { interaction, handler }: InteractionHandlerError) {
    if (!(error instanceof UserError)) this.container.logger.error(error, `Interaction handler ${handler.name} error`);

    if (!interaction.isRepliable()) return;

    const content = error instanceof UserError ? error.message : "Match update failed";
    const response = { content, allowedMentions: { parse: [] } };

    // Keeping errors private while refreshing the shared match panel
    if (interaction.isMessageComponent() && interaction.deferred && interaction.guildId) {
      const match = this.container.matches.get(interaction.guildId);
      await interaction.editReply(match ? matchMessage(match) : { components: [] });
    }

    if (interaction.replied || interaction.deferred) return interaction.followUp({ ...response, flags: MessageFlags.Ephemeral });

    return interaction.reply({ ...response, flags: MessageFlags.Ephemeral });
  }
}
