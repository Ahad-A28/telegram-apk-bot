// src/config/products.js

const PRODUCTS = {
  app1: {
    id: 'app1',
    name: 'YouTube Premium',
    priceInr: 349,
    demoVideoFileId: 'BAACAgUAAxkBAAONaTiA_0jVIpgrLysKsCK3yVTiWngAAn0YAAJnGcFVZ4YhjGJDtfo2BA',
     apkFileId: 'BQACAgUAAxkBAAO0aTiPqPeJtr9YksVT-mvx5BonAbQAAvkaAAIbfMBVdgbE5Xr_gWM2BA',
     howToVideoFileId: 'BAACAgUAAxkBAAPLaTiUP_1g6q7ufLD_cyjIq2JvyoIAAv4aAAIbfMBVAhWmfR_K-5U2BA'
    },
 
  app2: {
    id: 'app2',
    name: '💎FreeFire unlimited diamonds',
    priceInr: 249,
    apkFileName: 'auto-reply.apk',
    guideText: `📘 How to use Auto Reply Bot:

1️⃣ Install the app and give Notification access.  
2️⃣ Open the app and set your auto-reply message.  
3️⃣ Select which apps should get auto replies (WhatsApp, Telegram, etc.).  
4️⃣ Turn ON auto-reply.  
5️⃣ Incoming messages will get your saved response automatically.`,
  },
  app3: {
    id: 'app3',
    name: '📺 Tv live Channels',
    priceInr: 129,
    apkFileName: 'call-recorder.apk',
    guideText: `📘 How to use Call Recorder:

1️⃣ Install the app and allow Microphone + Storage permissions.  
2️⃣ Turn ON "Auto record" in the app settings.  
3️⃣ Make or receive a call.  
4️⃣ Open the app → "Recordings" tab to listen or share.  
5️⃣ Delete old recordings to free up space.`,
  },
};

module.exports = { PRODUCTS };
