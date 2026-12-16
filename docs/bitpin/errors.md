---
title: خطاهای بیت‌پین (Errors)
topic: errors
keywords:
  - خطای بیت‌پین
  - 401
  - token_not_valid
  - 404
  - authenticated
---

# خطاها

## خطای احراز هویت نداشتن

```json
{ "detail": "Authentication credentials were not provided." }
```

وضعیت: `401`. یعنی هدر `Authorization` نرسیده یا خالی است.

## خطای توکن نامعتبر

```json
{
  "detail": "Given token not valid for any token type",
  "code": "token_not_valid",
  "messages": [
    { "token_class": "AccessToken", "token_type": "access", "message": "Token is invalid" }
  ]
}
```

وضعیت: `401`. یعنی توکن اشتباه یا منقضی است؛ با refresh توکن تازه بگیر.

## خطای مسیر یا نماد اشتباه

```html
<h1>Not Found</h1><p>The requested resource was not found on this server.</p>
```

وضعیت: `404`. دو علت رایج:

- مسیر `/api/v1` را جا انداخته‌ای.
- نماد را چسبیده نوشته‌ای؛ باید `BTC_IRT` باشد نه `BTCIRT`.

## خطاهای رایج

| کد | معنی | راه‌حل |
| --- | --- | --- |
| `200` | موفق | — |
| `401` با `credentials were not provided` | هدر احراز هویت خالی است | `Authorization: Bearer …` را بفرست |
| `401` با `token_not_valid` | توکن منقضی یا نامعتبر | با refresh توکن تازه بگیر |
| `404` | مسیر یا نماد اشتباه | `/api/v1` و فرمت `BASE_QUOTE` را بررسی کن |
| `5xx` | خطای داخلی | با backoff دوباره تلاش کن |

## نکات

- پاسخ `404` این API HTML است، نه JSON؛ در کلاینت قبل از `response.json()` نوع محتوا را چک کن.
- خطای `401` را با ارسال مجدد کورکورانه حل نکن؛ اول منقضی‌بودن توکن را بررسی کن تا در حلقهٔ retry نیفتی.
- برای دیباگ، اول یک اندپوینت عمومی (`/mkt/markets/`) صدا بزن؛ اگر آن جواب داد، مشکل شبکه یا نماد نیست و مستقیم به احراز هویت مربوط است.

## منابع رسمی

- <https://docs.bitpin.ir/v1/docs/Introduction/bitpin-api-documentation>
