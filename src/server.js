// src/utils/server.js

require('dotenv').config();
const express = require('express');
const { bot } = require('./bot');
const { registerStartHandlers  } = require('./handlers/start');
const { registerAdminHandlers } = require('./handlers/admin')
 

const app = express();

app.use(express.json());

registerAdminHandlers(bot);
registerStartHandlers(bot);
 




// Start bot
bot.launch().then(() => console.log('Telegram bot started'));

// Start HTTP server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Express server listening on port ${PORT}`);
});

// Graceful shutdown
process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
