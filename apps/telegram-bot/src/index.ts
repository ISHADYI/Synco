import { bot } from "./bot/bot.ts";

bot.launch(
  {
    allowedUpdates: ["message", "my_chat_member"],
  },
  () => {
    console.log("Telegram bot started");
  },
);

process.once("SIGINT", () => bot.stop("SIGINT"));
process.once("SIGTERM", () => bot.stop("SIGTERM"));
