// src/services/paymentStore.js

// key: `${chatId}:${productId}` -> { paymentLinkId }
const store = new Map();

function makeKey(chatId, productId) {
  return `${chatId}:${productId}`;
}

function savePaymentLink(chatId, productId, paymentLinkId) {
  store.set(makeKey(chatId, productId), { paymentLinkId });
}

function getPaymentLink(chatId, productId) {
  const data = store.get(makeKey(chatId, productId));
  return data ? data.paymentLinkId : null;
}

function clearPaymentLink(chatId, productId) {
  store.delete(makeKey(chatId, productId));
}

module.exports = {
  savePaymentLink,
  getPaymentLink,
  clearPaymentLink,
};
