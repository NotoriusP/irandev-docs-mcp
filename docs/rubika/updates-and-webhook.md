---
title: دریافت آپدیت‌ها و وبهوک (Updates)
topic: updates-and-webhook
keywords:
  - getUpdates
  - start_id
  - next_offset_id
  - updateBotEndpoints
  - receiveUpdate
  - receiveInlineMessage
---

# دریافت آپدیت‌ها

## getUpdates (Long Polling)

```bash
curl -X POST 'https://botapi.rubika.ir/v3/{token}/getUpdates' \
  -H 'Content-Type: application/json' \
  -d '{ "limit": 10 }'
```

| فیلد | نوع | توضیح |
| --- | --- | --- |
| `offset_id` | string | مقدار `next_offset_id` درخواست قبلی را اینجا بگذار |
| `limit` | int | تعداد رکوردهای هر درخواست |

خروجی:

| فیلد | توضیح |
| --- | --- |
| `updates` | آرایه‌ای از `Update` |
| `next_offset_id` | شناسهٔ درخواست بعدی |

در polling، هر چند ثانیه (مثلاً ۵ ثانیه) با `start_id`/`offset_id` به‌روزشده درخواست بزن. تاخیر ذاتی این روش را بپذیر.

## وبهوک با updateBotEndpoints

```bash
curl -X POST 'https://botapi.rubika.ir/v3/{token}/updateBotEndpoints' \
  -H 'Content-Type: application/json' \
  -d '{ "url": "https://example.com/bot-endpoint", "type": "ReceiveUpdate" }'
```

| فیلد | نوع | توضیح |
| --- | --- | --- |
| `url` | string | آدرس سرور تو |
| `type` | enum | نوع اندپوینتی که تنظیم می‌شود |

برای انواع مختلف رویدادها باید Endpointهای مجزا تعریف کنی.

### receiveUpdate

هر بار کاربر پیامی بفرستد یا دکمه‌های `ChatKeypad` را لمس کند، یک `POST` با این بدنه می‌رسد:

```json
{
  "update": {
    "type": "NewMessage",
    "chat_id": "{chat_id}",
    "new_message": {
      "message_id": "{message_id}",
      "text": "custom text",
      "time": "1643122902",
      "is_edited": false,
      "sender_type": "User",
      "sender_id": "{sender_id}",
      "aux_data": { "start_id": null, "button_id": "{button_id}" }
    }
  }
}
```

### receiveInlineMessage

هر بار کاربر روی `InlineKeypad` کلیک کند، این بدنه می‌رسد:

```json
{
  "inline_message": {
    "sender_id": "{sender_id}",
    "text": "custom text",
    "location": null,
    "aux_data": { "start_id": null, "button_id": "{button_id}" },
    "message_id": "{message_id}",
    "chat_id": "{chat_id}"
  }
}
```

## کدام روش را انتخاب کنم؟

| معیار | getUpdates | Webhook |
| --- | --- | --- |
| راه‌اندازی | ساده | نیازمند دامنه و SSL |
| تاخیر | دارد | آنی |
| مناسب | توسعه و پروژهٔ کوچک | production |

## نکات

- وبهوک فقط روی آدرس‌های HTTPS کار می‌کند.
- اگر Endpoint پاسخ معتبر ندهد، پلتفرم ممکن است ارسال رویدادها را موقتاً متوقف کند.
- `button_id` در `aux_data` همان `id` دکمه‌ای است که در `InlineKeypad` فرستادی؛ با آن می‌فهمی کدام دکمه زده شده.

## منابع رسمی

- <https://rubika.ir/botapi>
- <https://rubika.ir/botapi/methods>
