import { matchMessage } from "../lib/matchMessage.js";
import { ApplyOptions } from "@sapphire/decorators";
import { Command } from "@sapphire/framework";
import { ApplicationIntegrationType, InteractionContextType } from "discord.js";

@ApplyOptions<Command.Options>({ description: "Custom matches", runIn: "GUILD_ANY" })
export class MatchCommand extends Command {
  public override registerApplicationCommands(registry: Command.Registry) {
    registry.registerChatInputCommand((builder) =>
      builder
        .setName(this.name)
        .setDescription(this.description)
        .setContexts(InteractionContextType.Guild)
        .setIntegrationTypes(ApplicationIntegrationType.GuildInstall)
        .addSubcommand((command) => command.setName("start").setDescription("Start a match"))
    );
  }

  public override async chatInputRun(interaction: Command.ChatInputCommandInteraction) {
    if (!interaction.inGuild()) return;

    await interaction.deferReply();

    const { matches } = this.container;

    const guild = await this.container.client.guilds.fetch(interaction.guildId);
    const member = await guild.members.fetch(interaction.user.id);

    const match = await matches.start(member);

    return interaction.editReply(matchMessage(match));
  }
}
