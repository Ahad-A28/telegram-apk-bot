// src/services/razorpay.js

const Razorpay = require('razorpay')
require('dotenv').config()

if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
  throw new Error('Missing Razorpay keys in .env')
}

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
})

async function createPaymentLink({ amountInPaise, description, chatId, productId }) {
  const payload = {
    amount: amountInPaise,
    currency: 'INR',
    description,
    notes: {
      telegram_chat_id: String(chatId),
      product_id: productId,
    },
  }

  const pl = await razorpay.paymentLink.create(payload)
  return { id: pl.id, shortUrl: pl.short_url }
}

async function isPaymentLinkPaid(paymentLinkId) {
  const pl = await razorpay.paymentLink.fetch(paymentLinkId)
  return pl.status === 'paid'
}

module.exports = {
  createPaymentLink,
  isPaymentLinkPaid,
}
