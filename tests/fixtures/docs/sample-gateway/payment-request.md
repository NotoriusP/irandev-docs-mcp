---
title: درخواست پرداخت (Payment Request)
topic: payment-request
keywords: [پرداخت, payment, درگاه, callback, تومان]
---

# درخواست پرداخت

برای گرفتن لینک پرداخت، یک درخواست به API درگاه بفرستید.

## ساخت درخواست

```http
POST /v1/payments
Content-Type: application/json
Authorization: Bearer YOUR_API_KEY
```

```json
{
  "amount": 100000,
  "currency": "IRT",
  "callback_url": "https://example.com/pay/callback",
  "description": "خرید اشتراک"
}
```

مبلغ به تومان (`IRT`) یا ریال (`IRR`) ارسال می‌شود و باید عددی مثبت باشد.

## پاسخ درگاه

در پاسخ موفق، `payment_url` و `authority` برگردانده می‌شود. کاربر را به `payment_url` هدایت کنید.

## تأیید تراکنش

بعد از بازگشت کاربر، با `authority` تراکنش را تأیید کنید:

```http
POST /v1/payments/verify
```

اگر تراکنش تأیید شود، وضعیت `paid` برمی‌گردد؛ در غیر این صورت مبلغ بعد از چند دقیقه آزاد می‌شود.

## خطاهای رایج

- `400` مبلغ نامعتبر است.
- `409` تراکنش قبلاً تأیید شده است.
