# custom-match-bot

Discord custom match helper - CS193 Project

## Setup

Install [Node.js 24](https://nodejs.org/en/download/archive/v24) and [pnpm](https://pnpm.io/installation/). After installing Node.js, you can install pnpm with:

```sh
npm install -g pnpm@latest
```

You need a Discord server you own or have "Manage Server" permission in.

1. Clone this repository and open a terminal in the folder containing `package.json` and run `pnpm install`.

2. Open the [Discord Developer Portal](https://discord.com/developers/applications). Click "New Application", enter a name, and click "Create".

3. Open "Bot", click "Reset Token", and copy the token. Copy `.env.example` to `.env` in the project folder and paste the token after `DISCORD_TOKEN=`.

4. Open "OAuth2", then "URL Generator". Select the `bot` and `applications.commands` scopes. Under "Bot Permissions", select "Administrator" for simple testing purposes.

5. Copy the "Generated URL" at the bottom and open it in your browser. Select your server and click "Authorize".

6. In Discord, open "User Settings", then "Advanced", and enable "Developer Mode". Right-click your server icon, select "Copy Server ID", and paste it after `GUILD_IDS=` in `.env`.

7. Run `pnpm dev` to build and start the bot. Keep the terminal running while using it.

8. Join a regular voice channel with 2 to 10 human players. Run `/match start` in a text channel on the same server.

`.env` file should look like this (placeholders should be replaced):

```env
DISCORD_TOKEN=your_bot_token
GUILD_IDS=your_server_id
```

Setting `GUILD_IDS` registers commands in that server for faster testing. Leave it empty for global registration, which can take longer.

The bot shows two shuffled teams and a random VALORANT map, creates team voice channels, and moves the players into them.

Run `/match status` to view the match. Run `/match end` to return players to the lobby and remove the empty team channels.

## Demo

[Video Walkthrough](https://youtu.be/stHoN50E6aA)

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

- Register players from voice channel
- Randomly divide players into two teams
- Randomly select a map from the list
- Create team voice channels and move players
- Display team assignments and the selected map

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

- Language: `TypeScript` w/ `Node.js`
- Libraries: `discord.js`, `@sapphire/framework`
- Data Storage: In memory
- External API: Discord API

## Documentation

You can find project documentations in `docs/` folder, including:

- [Eisenhower Matrix](docs/Eisenhower-Matrix.pdf)
- [Visio - System Architecture Diagram](docs/System-Architecture-Diagram.vsdx)
- [Image - System Architecture Diagram](docs/System-Architecture-Diagram.png)
