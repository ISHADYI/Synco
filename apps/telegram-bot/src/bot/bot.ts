import { Telegraf } from "telegraf";
import { env } from "../config/env.ts";
import { registerStart } from "./commands/start.ts";
import { registerChannelEvents } from "./handlers/channelEvents.ts";

export const bot = new Telegraf(env.TELEGRAM_BOT_TOKEN);

registerStart(bot);
registerChannelEvents(bot);
