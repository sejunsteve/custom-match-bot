import { CLIENT_OPTIONS } from "../config.js";
import { SapphireClient } from "@sapphire/framework";

export class CustomMatchClient extends SapphireClient {
  public constructor() {
    super(CLIENT_OPTIONS);
  }
}
