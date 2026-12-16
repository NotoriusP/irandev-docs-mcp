---
title: ارسال پیام و دکمه (Send Message)
topic: send-message
keywords:
  - sendMessage
  - answerCallbackQuery
  - inline_keyboard
  - reply_markup
  - chat_id
---

# ارسال پیام و دکمه

## sendMessage

```http
POST https://tapi.bale.ai/bot<token>/sendMessage
Content-Type: application/json
```

```json
{
  "chat_id": 123456789,
  "text": "سلام! چه کاری می‌توانم انجام دهم؟",
  "reply_markup": {
    "inline_keyboard": [
      [
        { "text": "تأیید", "callback_data": "confirm", "style": "success" },
        { "text": "لغو", "callback_data": "cancel", "style": "danger" }
      ]
    ]
  }
}
```

| پارامتر | توضیح |
| --- | --- |
| `chat_id` | شناسهٔ گفتگو؛ از `Update.message.chat.id` بگیر |
| `text` | متن پیام |
| `reply_markup` | صفحه‌کلید پاسخ یا inline |

## شیء Chat

| فیلد | توضیح |
| --- | --- |
| `id` | شناسهٔ یکتا. می‌تواند بزرگ‌تر از ۲³¹ باشد؛ آن را به‌صورت ۶۴ بیتی نگه دار |
| `type` | `private`، `group` یا `channel` |
| `title` | عنوان گروه یا کانال |
| `username` | نام کاربری در صورت وجود |
| `first_name` / `last_name` | نام در گفتگوی خصوصی |

## دکمه‌ها

### ReplyKeyboardMarkup

```json
{
  "keyboard": [[{ "text": "ارسال شماره", "request_contact": true }]],
  "resize_keyboard": true,
  "one_time_keyboard": false
}
```

هر دکمه می‌تواند `request_contact` یا `request_location` یا `web_app` داشته باشد.

### InlineKeyboardMarkup

```json
{
  "inline_keyboard": [
    [
      { "text": "تأیید", "callback_data": "confirm", "style": "success" },
      { "text": "لغو", "callback_data": "cancel", "style": "danger" }
    ],
    [{ "text": "ظرفیت تکمیل است", "disabled": {} }]
  ]
}
```

مقدار `callback_data` بین ۱ تا ۶۴ بایت است.

### فیلد `style`

| مقدار | رنگ |
| --- | --- |
| `primary` | `#00b894` |
| `success` | `#24863d` |
| `danger` | `#e82a3c` |

## پاسخ به کلیک دکمه

وقتی کاربر روی دکمهٔ inline می‌زند، آپدیتی با `callback_query` می‌رسد و دکمه تا وقتی `answerCallbackQuery` را صدا نزنی در حالت انتظار می‌ماند.

```http
POST https://tapi.bale.ai/bot<token>/answerCallbackQuery
Content-Type: application/json
```

```json
{ "callback_query_id": "<id>", "text": "انجام شد" }
```

> این متد را **همیشه** صدا بزن، حتی اگر نمی‌خواهی چیزی به کاربر نشان بدهی.

## حذف صفحه‌کلید

```json
{ "reply_markup": { "remove_keyboard": true } }
```

## استخراج `chat_id`

از آپدیت ورودی بگیر: `update.message.chat.id`. برای گروه‌ها و کانال‌ها هم همین مسیر است.

## نکات

- `chat_id` را به‌صورت رشته هم می‌توانی بفرستی؛ ولی برای گروه‌های بزرگ، عدد ۶۴ بیتی را دقیق نگه دار.
- برای آپلود فایل باید `multipart/form-data` بفرستی؛ درخواست JSON با فایل کار نمی‌کند.
- پاسخ موفق `ok: true` و `result` شامل `message_id` است.

## منابع رسمی

- <https://docs.bale.ai/>
