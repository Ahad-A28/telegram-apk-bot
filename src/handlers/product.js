const PRODUCTS = require('../config/products');

const handleProductSelection = (ctx) => {
  const productId = ctx.callbackQuery.data;
  const product = PRODUCTS[productId];

  if (product) {
    const message = `
      *${product.name}*
      Price: ₹${product.priceInr}
      Guide: ${product.guideText}
    `;

    ctx.replyWithMarkdown(message, {
      reply_markup: {
        inline_keyboard: [
          [{ text: 'Buy via Razorpay', callback_data: `buy_${productId}` }],
          [{ text: 'Back to Menu', callback_data: 'start' }]
        ]
      }
    });
  } else {
    ctx.reply('Product not found. Please try again.');
  }
};

module.exports = handleProductSelection;