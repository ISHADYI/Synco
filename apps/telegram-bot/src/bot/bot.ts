import { Telegraf } from "telegraf";
import { env } from "../config/env.ts";

export const bot = new Telegraf(env.TELEGRAM_BOT_TOKEN);

bot.start(async (ctx) => {
  await ctx.reply("Добро пожаловать в Synco!");
});
