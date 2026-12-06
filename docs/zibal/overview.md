---
title: معرفی درگاه زیبال (Overview)
topic: overview
keywords:
  - زیبال
  - zibal
  - درگاه پرداخت
  - payment gateway
  - merchant
  - callback
---

# معرفی درگاه پرداخت زیبال

## آدرس پایه

`https://gateway.zibal.ir`

APIهای زیبال RESTful هستند و درخواست/پاسخ‌ها JSON هستند. زیبال فقط به درخواست‌هایی که روی HTTPS ارسال شوند پاسخ می‌دهد.

## احراز هویت

هر درخواست پارامتر `merchant` دارد؛ کد درگاه که از پنل زیبال گرفته می‌شود.
برای تست، `merchant` را برابر `zibal` بگذار تا از حساب تستی استفاده کنی.

## چرخهٔ پرداخت

1. **درخواست پرداخت:** `POST /v1/request` و دریافت `trackId`.
2. **شروع پرداخت:** کاربر را به `GET /start/{trackId}` بفرست.
3. **Callback:** زیبال نتیجه را با متد `GET` و کوئری‌استرینگ (`success`، `trackId`، `status`، `orderId`) به `callbackUrl` می‌فرستد.
4. **تأیید:** `POST /v1/verify` را صدا بزن.
5. **استعلام (اختیاری):** `POST /v1/inquiry` برای گزارش کامل.

## Callback

```text
https://yourcallbackurl.com/callback?trackId=9900&success=1&status=2&orderId=1
```

- `success=1` یعنی تراکنش موفق بوده است.
- `status` از جدول وضعیت‌ها (فایل `errors.md`) خوانده می‌شود.
- بعد از callback موفق حتماً `verify` بزن؛ زیبال برای پایان جلسهٔ پرداخت به آن نیاز دارد.

## واحد پول

همهٔ مبلغ‌ها در مستندات زیبال به **ریال** هستند (مثلاً حداقل ۱٬۰۰۰ ریال).

## متد Lazy

زیبال مسیر «Lazy» هم دارد: `POST https://gateway.zibal.ir/request/lazy` (بدون پیشوند `/v1`). در این روش callback به‌جای Query String با `POST` و JSON فرستاده می‌شود و اگر ۲۰ دقیقه بعد از پرداخت تأییدیه نرسد، مبلغ به کارت پرداخت‌کننده برمی‌گردد.

## منابع رسمی

- <https://help.zibal.ir/ipg/>
- OpenAPI: <https://api.zibal.ir/static/helpdocs/ipg.json>
