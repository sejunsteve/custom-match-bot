import { CLIENT_OPTIONS } from "../config.js";
import { MatchManager } from "./MatchManager.js";
import { container, SapphireClient } from "@sapphire/framework";

export class CustomMatchClient extends SapphireClient {
  public constructor() {
    super(CLIENT_OPTIONS);

    container.matches = new MatchManager();
  }
}
