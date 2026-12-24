import type { Telegraf } from "telegraf";

export function registerChannelEvents(bot: Telegraf) {
  bot.on("my_chat_member", async (ctx) => {
    const event = ctx.myChatMember;
    const chat = event.chat;

    if (chat.type !== "channel") {
      return;
    }

    const oldMember = event.old_chat_member;
    const newMember = event.new_chat_member;

    const isPublic = Boolean(chat.username);

    const canPublish =
      newMember.status === "administrator" &&
      newMember.can_post_messages === true;

    const isRemoved =
      newMember.status === "left" || newMember.status === "kicked";

    console.log("ID канала:", chat.id);
    console.log("Название:", chat.title);
    console.log("Публичный канал:", isPublic);
    console.log("Права на публикацию:", canPublish);

    if (isRemoved) {
      console.log("Бот удалён из канала");
      return;
    }

    if (oldMember.status === "left" || oldMember.status === "kicked") {
      console.log("Бот добавлен в канал");
    } else {
      console.log("Статус или права бота изменены");
    }
  });
}
