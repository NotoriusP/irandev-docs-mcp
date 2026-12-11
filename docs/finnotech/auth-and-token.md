---
title: احراز هویت و توکن OAuth2 فینوتک (Client Credentials)
topic: auth-and-token
keywords:
  - فینوتک
  - oauth2
  - client_credentials
  - توکن
  - scopes
  - nid
  - refresh_token
  - trackId
---

# توکن Client Credential فینوتک

سرویس‌های غیرحسابی با رویکرد **Client Credential** صدا زده می‌شوند: بدون حضور یا رضایت پیامکی کاربر بیرونی.

## گرفتن توکن

```http
POST https://api.finnotech.ir/dev/v2/oauth2/token
Authorization: Basic BASE64(CLIENT_ID:CLIENT_SECRET)
Content-Type: application/json

{
  "grant_type": "client_credentials",
  "nid": "0123456789",
  "scopes": "oak:iban-inquiry:get"
}
```

| بخش | توضیح |
| --- | --- |
| `Authorization` | ‏Basic استاندارد؛ مقدار Base64 رشتهٔ `CLIENT_ID:CLIENT_SECRET` (از کنسول توسعه‌دهندگان) |
| `nid` | کد ملی ۱۰ رقمی شخص فراخوانی‌کننده که باید به کلاینت دسترسی داشته باشد |
| `scopes` | اسکوپ سرویس‌هایی که می‌خواهی صدا بزنی؛ با کاما جدا می‌شوند و باید از قبل روی کلاینت فعال شده باشند. اسکوپ غیرفعال داخل توکن صادرشده نمی‌آید |

محیط سندباکس: `https://sandboxapi.finnotech.ir/dev/v2/oauth2/token`

## پاسخ توکن

داخل `result`:

- `value`: توکنی که در هدر `Authorization: Bearer ...` سرویس‌ها استفاده می‌شود
- `scopes`: اسکوپ‌های صادرشده
- `lifeTime`: عمر توکن به میلی‌ثانیه
- `creationDate`: زمان ساخت (تاریخ شمسی)
- `refreshToken`: برای تمدید قبل از انقضا

## تمدید توکن

با همان endpoint و `grant_type: "refresh_token"` و ارسال refresh token، توکن جدید می‌گیری؛ احراز هویت باز با Basic (client id/secret).

## ساخت توکن از کنسول

راه سریع‌تر: در کنسول توسعه‌دهندگان وارد جزئیات کلاینت شو، در تب توکن‌ها بخش `Client_Credential Token` اسکوپ‌ها را انتخاب و «افزودن توکن» را بزن؛ مقدار توکن و رفرش توکن همان‌جا نمایش داده می‌شود.

## بعد از گرفتن توکن

سرویس را با هدر Bearer صدا بزن و در صورت نیاز `trackId` یکتا بفرست تا هر فراخوانی قابل پیگیری باشد.

## منابع رسمی

- <https://docs.finnotech.ir/guide.html>
- <https://docs.finnotech.ir/operations/boomrang-get-client-credential-token>
- <https://docs.finnotech.ir/operations/boomrang-refresh-token>
