import { CustomMatchClient } from "./lib/CustomMatchClient.js";
import { container } from "@sapphire/framework";

const client = new CustomMatchClient();

const { logger } = container;

try {
  logger.info("Logging in");
  await client.login();
} catch (error) {
  logger.fatal(error);
  await client.destroy();
}
