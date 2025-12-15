// src/handlers/start.js

const { Markup } = require('telegraf');
const { getProducts } = require('../services/productStore');
const { createPaymentLink, isPaymentLinkPaid } = require('../services/razorpay');
const { savePaymentLink, getPaymentLink, clearPaymentLink } = require('../services/paymentStore');

/* ---------------- MAIN KEYBOARD ---------------- */
const mainKeyboard = Markup.keyboard([
  ['🔄 Restart', '❓ Help']
])
.resize()
.persistent();

/* ---------------- REGISTER HANDLERS ---------------- */
function registerStartHandlers(bot) {

  /* -------- /start -------- */
  bot.start(async (ctx) => {
    const name = ctx.from.first_name || '';

    await ctx.reply(
      `👋 Hello *${name}*!\n\n` +
      `✨ Welcome to *Budget Bazaar APK Store* 🚀\n\n` +
      `💡 Download premium Android utilities instantly inside Telegram!\n\n` +
      `🔐 Secure Payment • ⚡ Instant Delivery • 📘 Step-by-step Guide`,
      {
        parse_mode: 'Markdown',
        reply_markup: mainKeyboard.reply_markup,
      }
    );

    await ctx.reply(
      '👇 *Select the APK you want to buy*',
      { parse_mode: 'Markdown' }
    );

    await sendProductMenu(ctx);
  });
  
    bot.action(['help'], async (ctx) => {
    await ctx.answerCbQuery();
   return ctx.reply(
      'Please send your inquiries along with a screenshot to ' +
      'budgetbazaar.tech@gmail.com.\n\n' +
      'Our team will aim to resolve the issue within 24–48 hours.\n\n' +
      'Thank you for your patience! 😊'
    );  });
  /* -------- Restart button -------- */
  bot.hears(/restart/i, async (ctx) => {
    return ctx.reply('/start');
  });

  /* -------- Help button -------- */
  bot.hears(/help/i, async (ctx) => {
    return ctx.reply(
      'Please send your inquiries along with a screenshot to ' +
      'budgetbazaar.tech@gmail.com.\n\n' +
      'Our team will aim to resolve the issue within 24–48 hours.\n\n' +
      'Thank you for your patience! 😊'
    );
  });

  /* -------- Product selection -------- */
  bot.action(/^product_/, async (ctx) => {
    try {
      await ctx.answerCbQuery();

      const productId = ctx.callbackQuery.data.replace('product_', '');
      const products = getProducts();
      const product = products[productId];

      if (!product) {
        return ctx.reply('❌ Product not found. Please restart the bot.');
      }

      const amountInPaise = product.priceInr * 100;

      const { id: paymentLinkId, shortUrl } = await createPaymentLink({
        amountInPaise,
        description: product.name,
        chatId: ctx.from.id,
        productId: product.id,
      });

      savePaymentLink(ctx.from.id, product.id, paymentLinkId);

      await ctx.reply(
        `🛒 *${product.name}*\n\n` +
        `💰 Price: ₹${product.priceInr}\n\n` +
        `After payment, you will receive:\n` +
        `✔ APK File\n✔ How-to Guide`,
        {
          parse_mode: 'Markdown',
          ...Markup.inlineKeyboard([
            [Markup.button.url('💳 Pay Now', shortUrl)],
            [Markup.button.callback('✅ I have paid', `confirm_${product.id}`)],
            [Markup.button.callback('⬅️ Back to menu', 'back_to_menu')],
          ]),
        }
      );

      if (product.demoVideoFileId) {
        ctx.replyWithVideo(product.demoVideoFileId, {
          caption: `🎥 Demo of ${product.name}`,
        }).catch(console.error);
      }

    } catch (err) {
      console.error(err);
      ctx.reply('Error creating payment link. Please try again.');
    }
  });

  /* -------- Confirm payment -------- */
  bot.action(/^confirm_/, async (ctx) => {
    try {
      await ctx.answerCbQuery();

      const productId = ctx.callbackQuery.data.replace('confirm_', '');
      const products = getProducts();
      const product = products[productId];

      if (!product) {
        return ctx.reply('❌ Product not found.');
      }

      const chatId = ctx.from.id;
      const paymentLinkId = getPaymentLink(chatId, product.id);

      if (!paymentLinkId) {
        return ctx.reply('Please create payment again.');
      }

      const paid = await isPaymentLinkPaid(paymentLinkId);
      if (!paid) {
        return ctx.reply('Payment not received yet.');
      }

      await ctx.replyWithDocument(product.apkFileId);

      if (product.howToVideoFileId) {
        await ctx.replyWithVideo(product.howToVideoFileId, {
          caption: `🎥 How to use ${product.name}`,
        });
      }

      clearPaymentLink(chatId, product.id);

    } catch (err) {
      console.error(err);
      ctx.reply('Error confirming payment.');
    }
  });

  /* -------- Back to menu -------- */
  bot.action('back_to_menu', async (ctx) => {
    await ctx.answerCbQuery();
    await sendProductMenu(ctx);
  });
}

/* ---------------- PRODUCT MENU ---------------- */
async function sendProductMenu(ctx) {
  const products = Object.values(getProducts());
  const buttons = [];

  for (let i = 0; i < products.length; i += 2) {
    const row = [];

    row.push(
      Markup.button.callback(
        `📦 ${products[i].name} • ₹${products[i].priceInr}`,
        `product_${products[i].id}`
      )
    );

    if (products[i + 1]) {
      row.push(
        Markup.button.callback(
          `📦 ${products[i + 1].name} • ₹${products[i + 1].priceInr}`,
          `product_${products[i + 1].id}`
        )
      );
    }

    buttons.push(row);
  }
  buttons.push([Markup.button.callback('❓ Help / Support', 'help')]);



  return ctx.reply(
    '🛍️ *Available APKs*',
    {
      parse_mode: 'Markdown',
      reply_markup: Markup.inlineKeyboard(buttons).reply_markup,
    }
  );
}

module.exports = { registerStartHandlers };
