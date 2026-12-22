---
title: متدهای بات سروش‌پلاس (Bot Methods)
topic: bot-methods
keywords:
  - sendMessage
  - getMe
  - editMessageText
  - sendPhoto
  - answerCallbackQuery
  - setMyCommands
---

# متدهای بات سروش‌پلاس

متدها به شکل `https://api.splus.ir/bot<token>/METHOD_NAME` صدا زده می‌شوند. داک رسمی بعضی متدها را «به‌زودی» علامت زده است؛ قبل از استفاده، صفحهٔ همان متد در داک رسمی را چک کن.

## متدهای پایه

| متد | کار |
| --- | --- |
| `getMe` | اطلاعات بات (تست درستی توکن) |
| `logOut` | خروج از سرور ابری قبل از اجرای محلی |
| `close` | بستن نمونهٔ بات قبل از جابه‌جایی سرور |

## ارسال و ویرایش پیام

- `sendMessage` — ارسال پیام متنی
- `forwardMessage` / `forwardMessages` / `copyMessage` / `copyMessages` — فوروارد و کپی
- `sendPhoto`، `sendAudio`، `sendDocument`، `sendVideo`، `sendAnimation`، `sendVoice`، `sendVideoNote`، `sendMediaGroup`، `sendSticker`، `sendLocation`، `sendContact`، `sendPoll`، `sendDice`
- `editMessageText`، `editMessageCaption`، `editMessageMedia`، `editMessageReplyMarkup`
- `deleteMessage`

## کیبورد و callback

- `answerCallbackQuery` برای بستن لودینگ دکمهٔ inline
- `setMyCommands`، `deleteMyCommands`، `getMyCommands` برای منوی دستورها

## دریافت آپدیت و webhook

- `getUpdates` (long polling)، `setWebhook`، `deleteWebhook`، `getWebhookInfo`

## پشتیبانی‌نشده یا «به‌زودی»

در داک رسمی برخی متدها مثل `sendChatAction`، `getUserProfilePhotos`، `pinChatMessage`، `unpinChatMessage` و `getChat` با برچسب «به‌زودی» آمده‌اند. به فهرست کامل داک تکیه کن و رفتار «پشتیبانی نمی‌شود» را در کدت هندل کن (خطای `ok: false`).

## شکل عمومی پارامترها

- `chat_id` (Integer or String): شناسهٔ چت یا `@username`.
- `text` (String): متن پیام.
- `reply_markup` (Object): کیبورد inline یا reply.
- `parse_mode`: `HTML` یا `Markdown`.

## منابع رسمی

- <https://soroushplus.com/p/documents/bot-platform>
