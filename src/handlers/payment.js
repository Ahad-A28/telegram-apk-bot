// src/handlers/payment.js

const crypto = require('crypto');
const path = require('path');
const { PRODUCTS } = require('../config/products');
const { bot } = require('../bot');

// Verify Razorpay webhook signature 
function verifySignature(bodyString, signature, secret) {
  const expected = crypto
    .createHmac('sha256', secret)
    .update(bodyString)
    .digest('hex');

  return expected === signature;
}

// Express handler for POST /razorpay-webhook
async function handleRazorpayWebhook(req, res) {
  const razorpaySignature = req.headers['x-razorpay-signature'];
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;

  if (!razorpaySignature || !secret) {
    return res.status(400).send('Missing signature or secret');
  }

  const bodyString = req.bodyString; // we will set this in server.js
  let payload;
  try {
    payload = JSON.parse(bodyString);
  } catch (err) {
    console.error('Invalid JSON in webhook:', err);
    return res.status(400).send('Invalid JSON');
  }

  // 1) Verify signature
  const isValid = verifySignature(bodyString, razorpaySignature, secret);
  if (!isValid) {
    console.warn('Invalid Razorpay webhook signature');
    return res.status(400).send('Invalid signature');
  }

  const event = payload.event;

  // 2) Handle payment_link.paid
  if (event === 'payment_link.paid') {
    try {
      const pl = payload.payload.payment_link.entity;
      const notes = pl.notes || {};
      const chatId = notes.telegram_chat_id;
      const productId = notes.product_id;

      if (!chatId || !productId) {
        console.error('Missing chatId or productId in notes');
        return res.status(200).send('Missing data in notes');
      }

      const product = PRODUCTS[productId];
      if (!product) {
        console.error('Unknown productId in notes:', productId);
        return res.status(200).send('Unknown product');
      }

      const apkFullPath = path.join(__dirname, '../../apks', product.apkFileName);

      // send APK
      await bot.telegram.sendDocument(chatId, {
        source: apkFullPath,
        filename: `${product.name}.apk`,
      });

      // send guide text
      await bot.telegram.sendMessage(chatId, product.guideText, {
        parse_mode: 'Markdown',
      });

      console.log(`Sent APK + guide for ${product.name} to chat ${chatId}`);
    } catch (err) {
      console.error('Error handling payment_link.paid:', err);
    }
  }

  res.status(200).send('ok');
}

module.exports = { handleRazorpayWebhook };
