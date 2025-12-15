// src/handlers/admin.js

const { Markup } = require('telegraf');
const { getSession, clearSession } = require('../services/adminSession');
const { getProducts, updateProduct, deleteProduct } = require('../services/productStore');

/* ---------------- UTILS ---------------- */

function isAdmin(ctx) {
  return ctx.from.id.toString() === process.env.ADMIN_TELEGRAM_ID;
}

function isComplete(s) {
  return (
    s.appId &&
    s.name &&
    s.priceInr &&
    s.demoVideoFileId &&
    s.apkFileId &&
    s.howToVideoFileId
  );
}

function missingFields(s) {
  const m = [];
  if (!s.appId) m.push('• App ID');
  if (!s.name) m.push('• Name');
  if (!s.priceInr) m.push('• Price');
  if (!s.demoVideoFileId) m.push('• Demo Video');
  if (!s.apkFileId) m.push('• APK');
  if (!s.howToVideoFileId) m.push('• How-to Video');
  return m;
}

/* ---------------- MAIN ---------------- */

function registerAdminHandlers(bot) {

  /* ---------- /admin ---------- */
  bot.command('admin', async (ctx) => {
  if (!isAdmin(ctx)) return ctx.reply('❌ Unauthorized');

  const s = getSession(ctx.from.id);
  s.step = 'WAIT_PASSWORD';

  return ctx.reply('🔐 Enter admin password:');
});

  /* ---------- TEXT FLOW ---------- */
  bot.on('text', async (ctx, next) => {
    if (!isAdmin(ctx)) return next();

    const s = getSession(ctx.from.id);
    if (!s.step) return next();

    switch (s.step) {

      case 'WAIT_PASSWORD':
        if (ctx.message.text !== process.env.ADMIN_PASSWORD) {
          return ctx.reply('❌ Wrong password');
        }

        s.step = 'ADMIN_MENU';
        return ctx.reply(
          'What do you want to do?',
          Markup.inlineKeyboard([
            [Markup.button.callback('📤 Upload New App', 'admin_upload')],
            [Markup.button.callback('✏️ Edit App', 'admin_edit')],
            [Markup.button.callback('🗑 Delete App', 'admin_delete')],
          ])
        );

      /* -------- UPLOAD FLOW -------- */

      case 'UPLOAD_APP_ID':
        s.appId = ctx.message.text.trim();
        s.step = 'UPLOAD_NAME';
        return ctx.reply('Enter App Name:');

      case 'UPLOAD_NAME':
        s.name = ctx.message.text.trim();
        s.step = 'UPLOAD_PRICE';
        return ctx.reply('Enter Price (INR):');

      case 'UPLOAD_PRICE':
        const price = Number(ctx.message.text);
        if (isNaN(price) || price <= 0) {
          return ctx.reply('❌ Enter a valid number');
        }
        s.priceInr = price;
        s.step = 'UPLOAD_DEMO';
        return ctx.reply('🎥 Upload Demo Video:');

      /* -------- EDIT FLOW -------- */

      case 'EDIT_SELECT_APP':
        s.appId = ctx.message.text.trim();
        if (!getProducts()[s.appId]) {
          return ctx.reply('❌ App not found');
        }

        s.step = 'EDIT_CHOOSE_FIELD';
        return ctx.reply(
          'What do you want to edit?',
          Markup.inlineKeyboard([
            [Markup.button.callback('📦 APK', 'edit_apk')],
            [Markup.button.callback('📝 Name', 'edit_name')],
            [Markup.button.callback('💰 Price', 'edit_price')],
            [Markup.button.callback('🎥 Demo Video', 'edit_demo')],
            [Markup.button.callback('📘 How-to Video', 'edit_howto')],
            [Markup.button.callback('🔙 Back', 'admin_back')],
          ])
        );

      case 'EDIT_NAME':
        updateProduct(s.appId, { name: ctx.message.text.trim() });
        clearSession(ctx.from.id);
        return ctx.reply('✅ Name updated');

      case 'EDIT_PRICE':
        const newPrice = Number(ctx.message.text);
        if (isNaN(newPrice) || newPrice <= 0) {
          return ctx.reply('❌ Enter a valid price number');
        }
        updateProduct(s.appId, { priceInr: newPrice });
        clearSession(ctx.from.id);
        return ctx.reply('✅ Price updated');

      /* -------- DELETE FLOW -------- */

      case 'DELETE_SELECT_APP':
        s.appId = ctx.message.text.trim();
        if (!getProducts()[s.appId]) {
          return ctx.reply('❌ App not found');
        }

        s.step = 'DELETE_CONFIRM';
        return ctx.reply(
          `⚠️ Delete *${s.appId}* ?`,
          {
            parse_mode: 'Markdown',
            ...Markup.inlineKeyboard([
              [Markup.button.callback('❌ Cancel', 'admin_back')],
              [Markup.button.callback('🗑 Delete', 'confirm_delete')],
            ]),
          }
        );
    }
  });

  /* ---------- FILE HANDLING ---------- */

  bot.on('video', async (ctx, next) => {
    if (!isAdmin(ctx)) return next();
    const s = getSession(ctx.from.id);

    if (s.step === 'UPLOAD_DEMO') {
      s.demoVideoFileId = ctx.message.video.file_id;
      s.step = 'UPLOAD_APK';
      return ctx.reply('📦 Upload APK file:');
    }

    if (s.step === 'UPLOAD_HOWTO') {
      s.howToVideoFileId = ctx.message.video.file_id;
      return showPreview(ctx, s);
    }

    if (s.editField === 'demo') {
      updateProduct(s.appId, { demoVideoFileId: ctx.message.video.file_id });
      clearSession(ctx.from.id);
      return ctx.reply('✅ Demo video updated');
    }

    if (s.editField === 'howto') {
      updateProduct(s.appId, { howToVideoFileId: ctx.message.video.file_id });
      clearSession(ctx.from.id);
      return ctx.reply('✅ How-to video updated');
    }

    next();
  });

  bot.on('document', async (ctx, next) => {
    if (!isAdmin(ctx)) return next();
    const s = getSession(ctx.from.id);

    if (s.step === 'UPLOAD_APK') {
      s.apkFileId = ctx.message.document.file_id;
      s.step = 'UPLOAD_HOWTO';
      return ctx.reply('📘 Upload How-to Video:');
    }

    if (s.editField === 'apk') {
      updateProduct(s.appId, { apkFileId: ctx.message.document.file_id });
      clearSession(ctx.from.id);
      return ctx.reply('✅ APK updated');
    }

    next();
  });

  /* ---------- BUTTON ACTIONS ---------- */

  bot.action('admin_upload', async (ctx) => {
    const s = getSession(ctx.from.id);
    s.step = 'UPLOAD_APP_ID';
    await ctx.answerCbQuery();
    ctx.reply('Enter App ID (example: app1)');
  });

  bot.action('admin_edit', async (ctx) => {
    const s = getSession(ctx.from.id);
    s.step = 'EDIT_SELECT_APP';
    await ctx.answerCbQuery();
    ctx.reply('Enter App ID to edit:');
  });

  bot.action('admin_delete', async (ctx) => {
    const s = getSession(ctx.from.id);
    s.step = 'DELETE_SELECT_APP';
    await ctx.answerCbQuery();
    ctx.reply('Enter App ID to delete:');
  });

  bot.action(['edit_apk', 'edit_demo', 'edit_howto', 'edit_name', 'edit_price'], async (ctx) => {
    const s = getSession(ctx.from.id);
    await ctx.answerCbQuery();

    if (ctx.callbackQuery.data === 'edit_name') {
      s.step = 'EDIT_NAME';
      return ctx.reply('Enter new name:');
    }

    if (ctx.callbackQuery.data === 'edit_price') {
      s.step = 'EDIT_PRICE';
      return ctx.reply('Enter new price (INR):');
    }

    s.editField =
      ctx.callbackQuery.data === 'edit_apk' ? 'apk' :
      ctx.callbackQuery.data === 'edit_demo' ? 'demo' :
      'howto';

    return ctx.reply('Upload new file:');
  });

  bot.action('confirm_delete', async (ctx) => {
    const s = getSession(ctx.from.id);
    deleteProduct(s.appId);
    clearSession(ctx.from.id);
    await ctx.answerCbQuery();
    ctx.reply('🗑 App deleted');
  });

  bot.action('admin_back', async (ctx) => {
    clearSession(ctx.from.id);
    await ctx.answerCbQuery();
    ctx.reply('Back to /admin');
  });
}

/* ---------- PREVIEW ---------- */

function showPreview(ctx, s) {
  if (!isComplete(s)) {
    return ctx.reply(
      '❌ All fields required:\n' +
      missingFields(s).join('\n')
    );
  }

  return ctx.reply(
    `📦 *Preview*\n\n` +
    `🆔 ${s.appId}\n` +
    `📛 ${s.name}\n` +
    `💰 ₹${s.priceInr}\n\n` +
    `🎥 Demo: ✅\n📦 APK: ✅\n📘 How-to: ✅`,
    {
      parse_mode: 'Markdown',
      ...Markup.inlineKeyboard([
        [Markup.button.callback('✅ Confirm Upload', 'confirm_upload')],
      ]),
    }
  );
}

module.exports = { registerAdminHandlers };
