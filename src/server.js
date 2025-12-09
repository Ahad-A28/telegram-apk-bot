// src/utils/server.js

require('dotenv').config();
const express = require('express');
const { bot } = require('./bot');
const { registerStartHandlers ,registerDebugFileId} = require('./handlers/start');
 

const app = express();

app.use(express.json());

registerStartHandlers(bot);
registerDebugFileId(bot);

// Register main handlers
registerStartHandlers(bot);

// Register debug handler (for file_id)
 ;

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
