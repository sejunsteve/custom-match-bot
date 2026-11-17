import { VALORANT } from "../lib/games.js";
import { matchMessage } from "../lib/matchMessage.js";
import { ApplyOptions } from "@sapphire/decorators";
import { Command } from "@sapphire/framework";
import { ApplicationIntegrationType, Colors, EmbedBuilder, InteractionContextType, MessageFlags } from "discord.js";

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
        .addSubcommand((command) => command.setName("maps").setDescription("Map list"))
        .addSubcommand((command) => command.setName("status").setDescription("Current teams and map"))
        .addSubcommand((command) => command.setName("end").setDescription("End the match"))
    );
  }

  public override async chatInputRun(interaction: Command.ChatInputCommandInteraction) {
    if (!interaction.inGuild()) return;

    const action = interaction.options.getSubcommand();
    await interaction.deferReply(action === "start" ? {} : { flags: MessageFlags.Ephemeral });

    const { matches } = this.container;

    if (action === "maps") {
      const game = VALORANT;

      return interaction.editReply({ embeds: [new EmbedBuilder().setColor(Colors.Aqua).setTitle(game.name).setDescription(game.maps.join("\n"))] });
    }

    const guild = await this.container.client.guilds.fetch(interaction.guildId);
    const member = await guild.members.fetch(interaction.user.id);

    if (action === "start") {
      const match = await matches.start(member);

      return interaction.editReply(matchMessage(match));
    }

    if (action === "end") {
      await matches.end(member);

      return interaction.editReply("Match ended");
    }

    const match = matches.get(guild.id);

    return interaction.editReply(match ? matchMessage(match) : "No active match");
  }
}
