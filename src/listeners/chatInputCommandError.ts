import { type ChatInputCommandErrorPayload, Listener, UserError } from "@sapphire/framework";
import { MessageFlags } from "discord.js";

export class ChatInputCommandErrorEvent extends Listener {
  public run(error: Error, { interaction, command }: ChatInputCommandErrorPayload) {
    if (!(error instanceof UserError)) this.container.logger.error(error, `Command ${command.name} error`);

    const content = error instanceof UserError ? error.message : "Command failed, check /match status before retrying";
    const response = { content, embeds: [], allowedMentions: { parse: [] } };

    if (interaction.replied || interaction.deferred) return interaction.editReply(response);

    return interaction.reply({ ...response, flags: MessageFlags.Ephemeral });
  }
}
