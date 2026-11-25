import { GAMES } from "./games.js";
import { Match } from "./Match.js";
import { matchMessage } from "./matchMessage.js";
import { container, UserError } from "@sapphire/framework";
import { ChannelType, DiscordAPIError, PermissionFlagsBits, type Guild, type GuildMember, type VoiceChannel } from "discord.js";

const voicePermissions = [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.Connect, PermissionFlagsBits.MoveMembers];

export class MatchManager {
  private match: Match | null = null;
  private busy = false;

  public constructor(public readonly games = GAMES) {}

  public getGame(id?: string) {
    const game = id ? this.games.get(id) : (this.games.get("valorant") ?? this.games.first());
    if (!game) throw new UserError({ identifier: "UnknownGame", message: "Unknown game" });

    return game;
  }

  public get(guildId: string) {
    return this.match?.guildId === guildId ? this.match : null;
  }

  public async start(host: GuildMember, gameId?: string, banMaps = false) {
    if (this.match || this.busy) {
      throw new UserError({ identifier: "MatchActive", message: "A match is already running" });
    }

    const lobby = host.voice.channel;
    if (!lobby || lobby.type !== ChannelType.GuildVoice) {
      throw new UserError({ identifier: "VoiceChannel", message: "Join a voice channel first" });
    }

    const players = [...lobby.members.values()].filter((member) => !member.user.bot);
    const match = new Match(
      host.guild.id,
      host.id,
      lobby.id,
      players.map((member) => member.id),
      this.getGame(gameId),
      banMaps
    );

    this.match = match;
    this.busy = true;

    try {
      if (match.status === "banning") {
        const me = await host.guild.members.fetchMe();
        this.checkPermissions(lobby, me);

        return match;
      }

      return await this.activate(host.guild, match);
    } catch (error) {
      if (!match.channelIds.some(Boolean)) this.match = null;

      throw error;
    } finally {
      this.busy = false;
    }
  }

  public async ban(member: GuildMember, customId: string, map: string) {
    const match = this.get(member.guild.id);

    // Preventing late submission of request
    if (!match || customId !== match.banId) throw new UserError({ identifier: "BanExpired", message: "This map selection has expired" });

    if (this.busy) throw new UserError({ identifier: "MatchBusy", message: "Match update in progress" });

    match.banMap(member.id, map);
    if (match.status === "banning") return match;

    this.busy = true;

    try {
      return await this.activate(member.guild, match);
    } finally {
      this.busy = false;
    }
  }

  public async end(member: GuildMember) {
    const match = this.get(member.guild.id);
    if (!match) throw new UserError({ identifier: "NoMatch", message: "No active match" });

    if (match.hostId !== member.id && !member.permissions.has(PermissionFlagsBits.MoveMembers)) {
      throw new UserError({ identifier: "MatchHost", message: "Only the host or a member with Move Members can end this match" });
    }

    if (this.busy) throw new UserError({ identifier: "MatchBusy", message: "Match update in progress" });

    this.busy = true;
    match.status = "cleanup";

    try {
      if (!(await this.cleanup(member.guild, match))) {
        throw new UserError({
          identifier: "CleanupIncomplete",
          message: "Cleanup failed, check permissions and occupied team channels before retrying /match end"
        });
      }

      match.status = "ended";

      await match.message?.edit(matchMessage(match, false)).catch((error) => container.logger.error(error, "Match message update failed"));

      this.match = null;
    } finally {
      this.busy = false;
    }
  }

  private async activate(guild: Guild, match: Match) {
    try {
      const lobby = await guild.channels.fetch(match.lobbyId);
      if (!lobby || lobby.type !== ChannelType.GuildVoice) throw new UserError({ identifier: "LobbyMissing", message: "Lobby not found" });

      const players: GuildMember[] = [];

      for (const playerId of match.players) {
        const player = guild.members.cache.get(playerId);
        if (!player || player.voice.channelId !== lobby.id) throw new UserError({ identifier: "PlayerLeft", message: "A player left the lobby" });
        players.push(player);
      }

      const me = await guild.members.fetchMe();
      this.checkPermissions(lobby, me);

      // Preventing team channels from being public when the lobby is private
      const overwrites = lobby.permissionOverwrites.cache.map((overwrite) => ({
        id: overwrite.id,
        type: overwrite.type,
        allow: overwrite.allow.bitfield,
        deny: overwrite.deny.bitfield
      }));

      for (const [index] of match.teams.entries()) {
        const channel = await guild.channels.create({
          name: `Team ${index + 1}`,
          type: ChannelType.GuildVoice,
          parent: lobby.parentId,
          bitrate: lobby.bitrate,
          permissionOverwrites: overwrites,
          reason: `Custom match started by ${match.hostId}`
        });
        match.channelIds.push(channel.id);
      }

      for (const [index, team] of match.teams.entries()) {
        const channel = guild.channels.cache.get(match.channelIds[index]!);
        if (!channel || channel.type !== ChannelType.GuildVoice) throw new Error("Team channel is unavailable");

        for (const playerId of team) {
          const player = players.find((member) => member.id === playerId)!;
          if (player.voice.channelId !== lobby.id) {
            throw new UserError({ identifier: "PlayerLeft", message: "A player left the lobby" });
          }
          if (!channel.permissionsFor(player).has([PermissionFlagsBits.ViewChannel, PermissionFlagsBits.Connect])) {
            throw new UserError({ identifier: "PlayerPermissions", message: "A player cannot view or connect to the team channels" });
          }

          await player.voice.setChannel(channel, "Custom match team assignment");
          await guild.voiceStates.fetch(player.id, { force: true });
        }
      }

      match.status = "active";

      return match;
    } catch (error) {
      match.status = "cleanup";

      if (!(await this.cleanup(guild, match))) {
        throw new UserError({
          identifier: "CleanupIncomplete",
          message: "Setup cleanup failed, check permissions and retry /match end"
        });
      }

      this.match = null;

      throw error;
    }
  }

  private checkPermissions(lobby: VoiceChannel, me: GuildMember) {
    if (!lobby.permissionsFor(me).has([...voicePermissions, PermissionFlagsBits.ManageChannels])) {
      throw new UserError({
        identifier: "BotPermissions",
        message: "Missing lobby permissions: View Channel, Connect, Move Members, Manage Channels"
      });
    }

    const permissions = lobby.parent?.permissionsFor(me) ?? me.permissions;
    if (!permissions.has(PermissionFlagsBits.ManageChannels)) {
      throw new UserError({
        identifier: "CategoryPermissions",
        message: "Missing Manage Channels permission in the lobby category or server"
      });
    }
  }

  private async cleanup(guild: Guild, match: Match) {
    const lobby = await guild.channels.fetch(match.lobbyId).catch(() => null);
    let moved = true;

    for (const playerId of match.players) {
      const player = guild.members.cache.get(playerId);
      if (!player?.voice.channelId || !match.channelIds.includes(player.voice.channelId)) continue;

      if (lobby?.type === ChannelType.GuildVoice) {
        try {
          await player.voice.setChannel(lobby, "Custom match ended");
          await guild.voiceStates.fetch(player.id, { force: true });
        } catch {
          moved = false;
        }
      }
    }

    if (!moved) return false;

    for (const [index, channelId] of match.channelIds.entries()) {
      if (!channelId) continue;

      try {
        const channel = await guild.channels.fetch(channelId);
        if (channel) {
          if (channel.type !== ChannelType.GuildVoice || channel.members.size) continue;

          await channel.delete("Custom match cleanup");
        }

        // Keeping each channel tied to its original team during cleanup retries
        match.channelIds[index] = null;
      } catch (error) {
        if (error instanceof DiscordAPIError && error.code === 10003) match.channelIds[index] = null;
      }
    }

    return match.channelIds.every((id) => id === null);
  }
}
