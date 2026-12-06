---
title: معرفی و احراز هویت اول‌ای‌آی (Overview)
topic: overview
keywords:
  - اول‌ای‌آی
  - هوش مصنوعی اول
  - avalai
  - base url
  - api key
  - openai sdk
---

# معرفی و احراز هویت اول‌ای‌آی

اول‌ای‌آی دسترسی یکپارچه به مدل‌های زبانی مختلف (از providerهای گوناگون) با API سازگار با OpenAI می‌دهد.

## آدرس پایه

```text
https://api.avalai.ir/v1
```

## کلید API

- کلید را از داشبورد بساز: <https://chat.avalai.ir/platform/home>
- کلیدها با پیشوند `aa-` شروع می‌شوند.
- در هدر بفرست:

```http
Authorization: Bearer aa-YOUR_API_KEY
```

کلید را فقط سمت سرور نگه دار.

## سازگاری با SDKها

- **OpenAI SDK** (پایتون/جاوااسکریپت/…): فقط `baseURL` را `https://api.avalai.ir/v1` بگذار.
- **Anthropic SDK**: آدرس پایه `https://api.avalai.ir` (بدون `/v1`) و هدر `x-api-key`.
- **Google GenAI SDK**: آدرس پایه `https://api.avalai.ir` (بدون `/v1`) و مسیرهای `/v1beta`.

## نمونه

```bash
curl https://api.avalai.ir/v1/responses \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $AVALAI_API_KEY" \
  -d '{
    "model": "MODEL_ID",
    "input": "Hello!"
  }'
```

## Responses یا Chat Completions؟

برای کارهای جدید (reasoning، ابزارها، خروجی ساختاریافته و چندنوبتی) از `/v1/responses` شروع کن؛ `/v1/chat/completions` برای سازگاری با کدها و فریم‌ورک‌های موجود است.

## منابع رسمی

- <https://docs.avalai.ir/en/>
- <https://docs.avalai.ir/en/libraries>
