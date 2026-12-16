---
title: ارسال پیام و دکمه در روبیکا (Send Message)
topic: send-message
keywords:
  - sendMessage
  - Keypad
  - InlineKeypad
  - chat_id
  - metadata
  - sendPoll
  - sendLocation
---

# ارسال پیام و دکمه

## ارسال پیام متنی ساده

```bash
curl -X POST 'https://botapi.rubika.ir/v3/{token}/sendMessage' \
  -H 'Content-Type: application/json' \
  -d '{
    "chat_id": "{chat_id}",
    "text": "سلام، این یک پیام آزمایشی است."
  }'
```

| فیلد | نوع | الزام | توضیح |
| --- | --- | --- | --- |
| `chat_id` | string | بله | شناسهٔ چت |
| `text` | string | بله | متن پیام |
| `disable_notification` | bool | خیر | غیرفعال‌کردن اعلان (پیش‌فرض `false`) |
| `reply_to_message_id` | string | خیر | شناسهٔ پیام برای ریپلای |

خروجی:

```json
{ "message_id": "..." }
```

## ارسال دکمه‌های زیر پیام (InlineKeypad)

```json
{
  "chat_id": "{chat_id}",
  "text": "مدیریت حساب",
  "inline_keypad": {
    "rows": [
      { "buttons": [{ "id": "100", "type": "Simple", "button_text": "افزودن حساب" }] },
      {
        "buttons": [
          { "id": "101", "type": "Simple", "button_text": "ویرایش حساب" },
          { "id": "102", "type": "Simple", "button_text": "حذف حساب" }
        ]
      }
    ]
  }
}
```

## ارسال صفحه‌کلید پایین صفحه (ChatKeypad)

```json
{
  "chat_id": "{chat_id}",
  "text": "از منوی زیر انتخاب کن",
  "chat_keypad_type": "New",
  "chat_keypad": {
    "rows": [
      { "buttons": [{ "id": "100", "type": "Simple", "button_text": "افزودن حساب" }] }
    ],
    "resize_keyboard": true,
    "one_time_keyboard": false
  }
}
```

`chat_keypad_type` مقدار `New` برای ساخت یا ویرایش و `Remove` برای حذف دارد.

## قالب‌بندی متن با Metadata

```json
{
  "chat_id": "{chat_id}",
  "text": "سلام کاربر عزیز!",
  "metadata": {
    "meta_data_parts": [
      { "type": "Bold", "from_index": 0, "length": 16 },
      { "type": "MentionText", "from_index": 5, "length": 11, "mention_text_user_id": "user_id" }
    ]
  }
}
```

`from_index` و `length` بر اساس کاراکترهای متن تعیین می‌شوند.

## سایر متدهای ارسال

| متد | کار |
| --- | --- |
| `sendPoll` | نظرسنجی با `question` و `options` |
| `sendLocation` | موقعیت مکانی با `latitude` و `longitude` |
| `sendContact` | مخاطب با `first_name`، `last_name` و `phone_number` |
| `sendFile` | ارسال فایل با `file_id` (بعد از آپلود) |

نمونهٔ نظرسنجی:

```json
{
  "chat_id": "{chat_id}",
  "question": "نظرت چیه؟",
  "options": ["بله", "خیر"]
}
```

## نکات

- `id` دکمه‌ها را یکتا انتخاب کن؛ وقتی کاربر کلیک می‌کند، همین `button_id` در `aux_data` برمی‌گردد.
- برای حذف صفحه‌کلید پایین صفحه، `editChatKeypad` را با `chat_keypad_type: "Remove"` صدا بزن.
- `sendFile` فقط `file_id` می‌گیرد؛ اول باید فایل را آپلود کنی و شناسه‌اش را بگیری.

## منابع رسمی

- <https://rubika.ir/botapi/methods>
