import { type ChatInputCommandDeniedPayload, Listener, type UserError } from "@sapphire/framework";
import { MessageFlags } from "discord.js";

export class ChatInputCommandDeniedEvent extends Listener {
  public run({ message: content }: UserError, { interaction }: ChatInputCommandDeniedPayload) {
    const response = { content, allowedMentions: { parse: [] } };

    if (interaction.replied || interaction.deferred) return interaction.editReply(response);

    return interaction.reply({ ...response, flags: MessageFlags.Ephemeral });
  }
}
