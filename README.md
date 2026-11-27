# custom-match-bot

Discord custom match helper

## Setup

Use Node.js 24 and pnpm.

1. Run `pnpm install`.
2. Copy `.env.example` to `.env` and set `DISCORD_TOKEN`.
3. Set `GUILD_IDS` for command registration, or leave it empty for global registration (slower).
4. Invite the bot with the `bot` and `applications.commands` scopes. Grant Administrator (for simple testing purposes).
5. Run `pnpm dev` to build and start dev environment.

## Project Goal

When having custom matches with friends, players need to manually divide players into teams, select a map, move players into separate voice channels, record teammates and results, etc. This projects is made to automate organization of custom match from start to end, using Discord bot.

## How it works

1. Players interact with Discord (as a form of slash command or other interactions) to start match.
2. Bot collects players from voice channel and randomly divides them into two teams.
3. Bot randomly selects a map from the list.
4. Bot creates team voice channels and move players into their assigned channels.
5. Bot sends the message about team assignments and selected map.

More in depth:

![System Architecture Diagram](docs/System-Architecture-Diagram.png)

## MVP Scope

* Register players from voice channel
* Randomly divide players into two teams
* Randomly select a map from the list
* Create team voice channels and move players
* Display team assignments and the selected map

MVP will focus on supporting one game and one match at a time.

## Roadmap

This roadmap includes completed, unfinished, and scheduled tasks.

- [x] Set up Discord client and environment variables
- [x] Register slash commands
- [x] Collect players from a voice channel
- [x] Randomly split players into two teams
- [x] Randomly select a map
- [x] Create team voice channels and move players
- [x] Display teams and selected map
- [x] End matches and clean up team channels
- [x] Test in a live Discord server
- [x] Random captain selection within teams
- [ ] Player selection by captains
- [x] Map banning before selection
- [x] Support multiple games using Game class/interface
- [ ] Match history and stats saving
- [ ] Multiple match at the same time

More on [Eisenhower Matrix](docs/Eisenhower-Matrix.pdf).

## Tech stack

* Language: `TypeScript` w/ `Node.js`
* Libraries: `discord.js`, `@sapphire/framework`
* Data Storage: In memory
* External API: Discord API

## Documentation

You can find project documentations in `docs/` folder, including:

* [Eisenhower Matrix](docs/Eisenhower-Matrix.pdf)
* [Visio - System Architecture Diagram](docs/System-Architecture-Diagram.vsdx)
* [Image - System Architecture Diagram](docs/System-Architecture-Diagram.png)
