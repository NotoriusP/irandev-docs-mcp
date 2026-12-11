---
title: تأیید، بازگشت وجه و فاکتور پی‌پینگ (Verify, Refund & Invoice)
topic: verify-and-inquiry
keywords:
  - پی پینگ
  - verify
  - تأیید پرداخت
  - reverse
  - استرداد
  - refund
  - invoice
  - فاکتور
---

# تأیید پرداخت

در callback نسخهٔ ۳، جزئیات پرداخت داخل فیلد `data` با فرمت JSON ارسال می‌شود. اگر وضعیت موفق بود، قبل از verify این تطبیق‌ها را انجام بده:

- سفارش را با `clientRefId` ارسالی از پی‌پینگ در دیتابیس خودت پیدا کن.
- `paymentCode` و `amount` ارسالی از پی‌پینگ را با مقادیر ذخیره‌شدهٔ خودت مقایسه کن. مبلغ و کد پرداخت را از دیتابیس خودت بخوان، نه از ورودی کاربر.

```http
POST https://api.payping.ir/v3/pay/verify
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json
```

بدنهٔ verify شامل مبلغ سفارش، `paymentCode` پرداخت و شناسهٔ مرجع پرداخت (`paymentRefId`) است که از callback می‌آید. فقط بعد از verify موفق سفارش را پرداخت‌شده کن.

## استعلام و بازگشت وجه (Reverse)

- برای دریافت اطلاعات پرداخت بر اساس مرجع و کد پرداخت، مسیر استعلام پرداخت در مرجع v3 به‌صورت `GET /v3/pay/paid/{refId}/{paymentCode}` مستند شده است.
- برای استرداد وجه از `POST /v3/pay/reverse` با `paymentRefId` و `paymentCode` استفاده می‌شود.

## فاکتور (Invoice)

پی‌پینگ سرویس فاکتور هم دارد:

- تأیید پرداخت فاکتور با `invoiceCode` و `refId` انجام می‌شود.
- آیتم مالی تکی با `GET /v1/product/{code}` و لینک ثابت پرداخت با `POST /v1/permalink` و `GET /v1/permalink/{code}` کار می‌کند؛ اطلاعات خریدار یک کد پرداخت هم از مسیر permalink همان آیتم قابل دریافت است.

جزئیات فیلدهای فاکتور و لینک ثابت در مرجع رسمی API پی‌پینگ است.

## منابع رسمی

- <https://docs.payping.ir/>
- <https://payping.io/api/>
