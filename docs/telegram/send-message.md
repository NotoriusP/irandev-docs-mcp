---
title: ارسال پیام (sendMessage)
topic: send-message
keywords:
  - sendMessage
  - ارسال پیام
  - chat_id
  - parse_mode
  - reply_markup
  - inline keyboard
---

# ارسال پیام

## درخواست

```http
POST https://api.telegram.org/bot<token>/sendMessage
Content-Type: application/json

{
  "chat_id": 123456789,
  "text": "سلام! سفارش شما ثبت شد.",
  "parse_mode": "HTML"
}
```

پارامترهای اصلی `sendMessage`:

| پارامتر | نوع | الزامی | توضیح |
| --- | --- | --- | --- |
| `chat_id` | Integer or String | Yes (مگر در پاسخ ephemeral) | شناسهٔ چت یا `@username` کانال |
| `text` | String | Yes | متن پیام، ۱ تا ۴۰۹۶ کاراکتر بعد از پارس entityها |
| `parse_mode` | String | Optional | `HTML`، `MarkdownV2` یا `Markdown` |
| `entities` | Array | Optional | جایگزین `parse_mode` با entityهای آماده |
| `reply_parameters` | Object | Optional | پاسخ به یک پیام مشخص |
| `reply_markup` | Object | Optional | کیبورد inline یا reply یا دستور حذف کیبورد |
| `disable_notification` | Boolean | Optional | ارسال بی‌صدا |
| `protect_content` | Boolean | Optional | جلوگیری از فوروارد و ذخیره |
| `link_preview_options` | Object | Optional | تنظیم پیش‌نمایش لینک |

## پاسخ موفق

پیام ارسال‌شده (شیء `Message`) در `result` برمی‌گردد و `message_id` آن برای ویرایش یا حذف بعدی لازم است.

## کیبورد inline

```json
{
  "chat_id": 123456789,
  "text": "سفارش را تأیید می‌کنید؟",
  "reply_markup": {
    "inline_keyboard": [[
      { "text": "✅ تأیید", "callback_data": "approve:42" },
      { "text": "❌ لغو", "callback_data": "cancel:42" }
    ]]
  }
}
```

با فشردن دکمه، ربات یک `callback_query` می‌گیرد و باید با `answerCallbackQuery` پاسخ دهد.

## تله‌های رایج

- **HTML/Markdown نیاز به escape دارد:** کاراکترهای `& < >` در `HTML`، و کاراکترهای خاص MarkdownV2 (`_ * [ ] ( ) ~ ` > # + - = | { } . !`) باید escape شوند وگرنه `400 Bad Request: can't parse entities`.
- **chat_id اشتباه:** اگر کاربر هنوز ربات را `/start` نکرده باشد خطای `403 Forbidden: bot can't initiate conversation with a user` می‌گیری؛ ربات نمی‌تواند اول شروع کند.
- **طول متن:** بیش از ۴۰۹۶ کاراکتر خطاست؛ پیام را به بخش‌های کوچک‌تر بشکن.
- **rate limit:** در ارسال انبوه، خطای `429 Too Many Requests` با فیلد `parameters.retry_after` می‌آید؛ احترام بگذار و backoff کن.
- **ویرایش به‌جای ارسال تکراری:** برای به‌روزرسانی وضعیت از `editMessageText` استفاده کن، نه ارسال پیام جدید.

## منابع رسمی

- <https://core.telegram.org/bots/api#sendmessage>
