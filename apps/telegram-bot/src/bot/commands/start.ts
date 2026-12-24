import type { Telegraf } from "telegraf";

export function registerStart(bot: Telegraf) {
  bot.start(async (ctx) => {
    await ctx.reply("Добро пожаловать в Synco!");
  });
}
