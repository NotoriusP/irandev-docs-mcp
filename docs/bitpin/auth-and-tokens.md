---
title: توکن و دسترسی حساب (Auth & Tokens)
topic: auth-and-tokens
keywords:
  - authorization bearer
  - access token
  - refresh token
  - jwt
  - odr/orders
  - wlt/wallets
---

# توکن و دسترسی حساب

## اندپوینت‌هایی که احراز هویت می‌خواهند

| اندپوینت | کاربرد |
| --- | --- |
| `GET /odr/orders/` | سفارش‌های کاربر |
| `GET /wlt/wallets/` | کیف پول‌ها |

بدون توکن، این‌ها پاسخ `401` می‌دهند:

```json
{ "detail": "Authentication credentials were not provided." }
```

## نوع احراز هویت: JWT

اگر توکن نامعتبر یا منقضی بفرستی، پیام صریحاً از JWT حرف می‌زند:

```json
{
  "detail": "Given token not valid for any token type",
  "code": "token_not_valid",
  "messages": [
    {
      "token_class": "AccessToken",
      "token_type": "access",
      "message": "Token is invalid"
    }
  ]
}
```

یعنی هدر باید یک **Bearer token** از نوع access باشد:

```http
Authorization: Bearer <ACCESS_TOKEN>
```

## چرخهٔ کار

۱. با کلید API و secret حساب، توکن access و refresh بگیر.
۲. توکن access را در هدر `Authorization` بفرست.
۳. وقتی منقضی شد، با refresh توکن تازه بگیر؛ کاربر را دوباره وارد نکن.
۴. refresh را هم به‌صورت دوره‌ای نو کن تا معامله از کار نیفتد.

## نکات امنیتی

- توکن و secret را در کلاینت عمومی (مرورگر یا اپ موبایل) نگه ندار؛ درخواست‌های خصوصی را از سرور بفرست.
- سطح دسترسی کلید API را حداقل بگیر و مجوز برداشت را فقط اگر لازم داری فعال کن.
- توکن را در لاگ‌ها و پیام‌های خطا چاپ نکن؛ در خطاهای `401` فقط نوع خطا را لاگ کن.

## نکات عملی

- هدر `X-API-Key` روی این API کار نمی‌کند؛ حتی با مقدار درست هم پاسخ `401` می‌گیری چون سیستم ورودش JWT است.
- به‌جای پیکربندی دستی، می‌توانی از SDKهای جامعه استفاده کنی؛ همین مسیر `/api/v1` را پوشش می‌دهند، ولی مرجع نهایی مستندات رسمی است.

## منابع رسمی

- <https://docs.bitpin.ir/v1/docs/Introduction/bitpin-api-documentation>
