// src/utils/bot.js

const { Telegraf } = require('telegraf');
require('dotenv').config();

if (!process.env.BOT_TOKEN) {
  throw new Error('BOT_TOKEN is missing in .env');
}

const bot = new Telegraf(process.env.BOT_TOKEN);

module.exports = { bot };
