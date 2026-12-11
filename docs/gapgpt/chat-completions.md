---
title: تکمیل چت با گپ‌جی‌پی‌تی (Chat Completions)
topic: chat-completions
keywords:
  - گپ جی پی تی
  - chat completions
  - messages
  - model
  - stream
  - openai sdk
---

# تکمیل چت (Chat Completions)

مسیر اصلی گفت‌وگو همان مسیر OpenAI است:

```http
POST https://api.gapgpt.app/v1/chat/completions
Authorization: Bearer YOUR_GAPGPT_API_KEY
Content-Type: application/json
```

```json
{
  "model": "gpt-4o",
  "messages": [
    { "role": "system", "content": "You are a helpful assistant." },
    { "role": "user", "content": "سلام، چطور می‌تونم شما را به اپم وصل کنم؟" }
  ]
}
```

## پارامترهای اصلی

| پارامتر | توضیح |
| --- | --- |
| `model` | شناسهٔ مدل؛ نام دقیق را از لیست مدل‌های گپ‌جی‌پی‌تی بگیر |
| `messages` | آرایهٔ پیام‌ها با نقش‌های `system`، `user`، `assistant` |
| `temperature` | خلاقیت پاسخ؛ مثل OpenAI |
| `max_tokens` | سقف توکن خروجی |
| `stream` | اگر `true` باشد پاسخ به‌صورت chunkهای استریم می‌آید |

شکل درخواست و پاسخ مثل OpenAI است؛ خروجی در `choices[0].message.content` برمی‌گردد و مصرف توکن در `usage`.

## نمونه با curl

```bash
curl https://api.gapgpt.app/v1/chat/completions \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer YOUR_GAPGPT_API_KEY' \
  -d '{
    "model": "gpt-4o",
    "messages": [{"role": "user", "content": "سلام!"}]
  }'
```

## نکته‌ها

- برای جابه‌جایی بین providerها معمولاً فقط `model` و کلید/base URL عوض می‌شوند؛ کد OpenAI خودت را دستکاری نکن.
- اگر مدل خطای «یافت نشد» داد، اول نام مدل را در پنل گپ‌جی‌پی‌تی چک کن؛ لیست مدل‌ها ثابت نیست.

## منابع رسمی

- <https://gapgpt.app>
- <https://gapgpt.app/blog/api-gapgpt/1221/>
