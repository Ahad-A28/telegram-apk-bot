// src/handlers/start.js

const { Markup } = require('telegraf');
const { PRODUCTS } = require('../config/products');
const { createPaymentLink, isPaymentLinkPaid } = require('../services/razorpay');
const { savePaymentLink, getPaymentLink, clearPaymentLink } = require('../services/paymentStore');

/**
 * Register handlers related to /start and product selection.
 * @param {Telegraf} bot
 * 
 */

function registerStartHandlers(bot) {




  // /start command - improved UI
  bot.start(async (ctx) => {
    const name = ctx.from.first_name || '';

    // 1st Welcome message (landing page style)
    await ctx.reply(
      `👋 Hello *${name}*!\n\n` +
        `✨ Welcome to *Budget Bazaar APK Store* 🚀\n\n` +
        `💡 Download premium Android utilities instantly inside Telegram!\n\n` +
        `🔐 Secure Payment • ⚡ Instant Delivery • 📘 Step-by-step Guide`,
      { parse_mode: 'Markdown' }
    );

    // 2nd message (Menu heading)
    await ctx.reply(`👇 *Select the APK you want to buy*`, {
      parse_mode: 'Markdown',
    });

    // show menu
    await sendProductMenu(ctx);
  });

  // Product selection (user taps one of the 3 real apps)
  bot.action(['product_app1', 'product_app2', 'product_app3'], async (ctx) => {
    try {
      await ctx.answerCbQuery();

      const action = ctx.callbackQuery.data; // e.g. "product_app1"
      const productId = action.replace('product_', ''); // "app1", "app2", "app3"
      const product = PRODUCTS[productId];

      if (!product) {
        return ctx.reply('Sorry, this product does not exist.');
      }

      const amountInPaise = product.priceInr * 100;

      // 1) Create payment link
      const { id: paymentLinkId, shortUrl } = await createPaymentLink({
        amountInPaise,
        description: product.name,
        chatId: ctx.from.id,
        productId: product.id,
      });

      // 2) Save payment link so we can verify later
      savePaymentLink(ctx.from.id, product.id, paymentLinkId);

      const text =
        `🛒 *${product.name}*\n\n` +
        `💰 Price: ₹${product.priceInr}\n\n` +
        `After successful payment, I will send you:\n` +
        `✔ APK File\n` +
        `✔ How-to-use Guide`;

      // 3) Send price card + buttons immediately (fast UX)
      await ctx.reply(text, {
        parse_mode: 'Markdown',
        ...Markup.inlineKeyboard([
          [Markup.button.url('💳 Pay Now', shortUrl)],
          [Markup.button.callback('✅ I have paid', `confirm_${product.id}`)],
          [Markup.button.callback('⬅️ Back to menu', 'back_to_menu')],
        ]),
      });

      // 4) Send demo video using file_id (non-blocking)
      if (product.demoVideoFileId) {
        ctx
          .replyWithVideo(product.demoVideoFileId, {
            caption: `🎥 Demo of ${product.name}`,
          })
          .catch((err) =>
            console.error('Error sending demo video:', err)
          );
      }
    } catch (err) {
      console.error('Error creating payment link:', err);
      return ctx.reply(
        'Error creating payment link. Please try again in a moment.'
      );
    }
  });

  // Confirm payment button: user taps "I have paid"
  bot.action(['confirm_app1', 'confirm_app2', 'confirm_app3'], async (ctx) => {
    try {
      await ctx.answerCbQuery();

      const action = ctx.callbackQuery.data; // e.g. "confirm_app1"
      const productId = action.replace('confirm_', ''); // "app1"
      const product = PRODUCTS[productId];

      if (!product) {
        return ctx.reply(
          'Product info not found. Please try again from /start.'
        );
      }

      const chatId = ctx.from.id;
      const paymentLinkId = getPaymentLink(chatId, product.id);

      if (!paymentLinkId) {
        return ctx.reply(
          'Please create a new payment link by selecting the product again.'
        );
      }

      // Check with Razorpay if this payment link is paid
      const paid = await isPaymentLinkPaid(paymentLinkId);

      if (!paid) {
        return ctx.reply(
          'Payment not received yet. Please complete payment and tap again.'
        );
      }

      // ✅ Payment is confirmed → send APK + guide
      if (!product.apkFileId) {
        console.error('No apkFileId configured for product', product.id);
        return ctx.reply(
          'APK is not configured correctly. Please contact support.'
        );
      }

      // Send APK instantly via file_id
      await ctx.replyWithDocument(product.apkFileId);

      // Send how-to-use guide
      if (product.guideText) {
        await ctx.reply(product.guideText, { parse_mode: 'Markdown' });
      }
// Send how-to-video if available
if (product.howToVideoFileId) {
  await ctx.replyWithVideo(product.howToVideoFileId, {
    caption: `🎥 How to install ${product.name}`
  });
}

      // Clear from store so we don't reuse same link
      clearPaymentLink(chatId, product.id);
    } catch (err) {
      console.error('Error confirming payment:', err);
      return ctx.reply(
        'Error while checking payment. Please try again.'
      );
    }
  });

  // Coming soon
  bot.action(['coming_soon_1', 'coming_soon_2'], async (ctx) => {
    await ctx.answerCbQuery();
    return ctx.reply('⏳ This app is coming tonight. Stay tuned!');
  });
  bot.action(['help'], async (ctx) => {
    await ctx.answerCbQuery();
    return ctx.reply('Please send your inquiries along with a screenshot to budgetbazaar.tech@gmail.com , and our team will aim to resolve the issue within 24–48 hours. Thank you for your patience! 😊' ) ;
  });

  // Back to menu
  bot.action('back_to_menu', async (ctx) => {
    await ctx.answerCbQuery();
    await sendProductMenu(ctx);
  });
}

// Send menu UI
async function sendProductMenu(ctx) {
  return ctx.reply(
    '👇 Select an APK:',
    Markup.inlineKeyboard([
      [
        Markup.button.callback(' ▶️ Youtube Premium', 'product_app1'),
        Markup.button.callback('💎FreeFire unlimited diamonds (soon)', 'coming_soon_1'),
      ],
      [Markup.button.callback('📺 Tv live Channels (soon)', 'coming_soon_2')],
      [Markup.button.callback('‼️Help', 'help')],
    ])
  );
}
function registerDebugFileId(bot) {
  bot.on('message', async (ctx) => {
    // DOCUMENT (apk sent as file)
    if (ctx.message.document) {
      console.log("DOCUMENT file_id:", ctx.message.document.file_id);
      await ctx.reply("Got your document 👍 Check console.");
    }

    // VIDEO (demo / tutorial videos)
    if (ctx.message.video) {
      console.log("VIDEO file_id:", ctx.message.video.file_id);
      await ctx.reply("Got your video 👍 Check console.");
    }
  });
}

module.exports = {
  registerStartHandlers,
  registerDebugFileId,
};

