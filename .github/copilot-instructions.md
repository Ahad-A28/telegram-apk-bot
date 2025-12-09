# Copilot Instructions – Telegram Multi-APK Bot (Razorpay + Guides)

These instructions tell GitHub Copilot how to assist with this repository.

The project is a **Telegram bot** using **Node.js** where:

1. `/start` shows **three available APK products** and **two Coming Soon** items.
2. Each available APK has:
   - Unique product ID
   - Price
   - Local .apk path
   - A “How to use” guide text
3. User taps a product → sees product details + Buy button.
4. Razorpay checkout opens in browser.
5. Razorpay webhook confirms payment.
6. Bot automatically sends:
   - The purchased APK file
   - The product’s “How to use” guide

Copilot should follow and improve this multi-product design.

---

## 1. Project overview

- Language: **JavaScript (Node.js)**
- Bot: **Telegraf**
- Backend: **Express**
- Payments: **Razorpay Orders API** + **Webhooks**
- Secrets: `.env` only (never commit secrets)
- Goal: Keep code readable, simple, and focused on delivering multiple APKs.

Copilot should generate clean, small functions, not over-abstract.

---

## 2. Products and UI requirements

Copilot must preserve these UI rules:

- `/start`:
  - Show 3 real APKs (buyable)
  - Show 2 “Coming soon” buttons
  - Use **inline keyboard**
- On selecting a real product:
  - Show product name, price, and description
  - Show **Buy via Razorpay** button
  - Include a “Back to Menu” button
- Coming soon buttons should only reply a simple message (no purchase)

---

## 3. Data model for products

Copilot should ensure there is a single **PRODUCTS** object containing:

- `id`
- `name`
- `priceInr`
- `apkPath`
- `guideText`

Example:

```js
const PRODUCTS = {
  app1: { id:'app1', name:'Status Saver', priceInr:79, apkPath:'...', guideText:'...' },
  ...
}
