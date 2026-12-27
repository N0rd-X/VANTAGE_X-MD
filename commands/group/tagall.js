"use strict";

const config                 = require("../../config");
const { send, requireGroup } = require("../../helpers");
const { card, sc }           = require("../../lib/messageStyle");

module.exports = {
  name: "tagall",
  aliases: ["mentionall", "all"],
  category: "group",
  description: "Tag all group members with a styled list",
  usage: `${config.prefix}tagall <message>`,

  async execute(sock, msg, args) {
    const jid = msg.key.remoteJid;
    try {
      const ctx = await requireGroup(sock, msg, { admin: true });
      if (!ctx) return;

      const participants = ctx.meta.participants.map((p) => p.id);
      const message = args.join(" ").trim() || "📢 Attention everyone!";

      const memberLines = participants.map(
        (id, i) => `${String(i + 1).padStart(2, "0")}. @${id.split("@")[0]}`,
      );

      const text = card(
        `📢【 ${sc("tag all")} 】`,
        [`💬 ${message}`],
        [`👥 ${sc(`members (${participants.length})`)}`],
        memberLines,
      );

      await sock.sendMessage(
        jid,
        { text, mentions: participants },
        { quoted: msg },
      );
    } catch (err) {
      console.error("[tagall]", err.message);
      await send(sock, jid, global.mess.error);
    }
  },
};
