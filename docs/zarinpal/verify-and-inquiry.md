---
title: تأیید و استعلام تراکنش (Verify & Inquiry)
topic: verify-and-inquiry
keywords:
  - تأیید
  - تایید
  - verify
  - inquiry
  - استعلام
  - ref_id
  - unVerified
---

# تأیید و استعلام تراکنش

## تأیید پرداخت (verify)

```http
POST https://payment.zarinpal.com/pg/v4/payment/verify.json
Content-Type: application/json
```

| پارامتر | نوع | توضیح |
| --- | --- | --- |
| `merchant_id` | String | کد ۳۶ کاراکتری پذیرنده |
| `amount` | Integer | مبلغ تراکنش به **ریال** |
| `authority` | String | شناسهٔ یکتای درخواست |

نمونه پاسخ موفق:

```json
{
  "data": {
    "code": 100,
    "message": "Verified",
    "card_hash": "1EBE3EBEBE35C7EC0F8D6EE4F2F859107A87822CA179BC9528767EA7B5489B69",
    "card_pan": "502229******5995",
    "ref_id": 201,
    "fee_type": "Merchant",
    "fee": 0
  },
  "errors": []
}
```

- `code=100`: تأیید موفق؛ `ref_id` را به کاربر نشان بده.
- `code=101`: قبلاً تأیید شده است (تراکنش موفق بوده).
- فقط وقتی `Status=OK` است `verify` بزن.
- `errors` در پاسخ موفق آرایهٔ خالی است؛ در پاسخ خطا ممکن است آبجکت `{ code, message, validations? }` باشد. پس در کد کلاینت فقط آرایه فرض نشود (جزئیات در تاپیک `errors`).

## استعلام وضعیت (inquiry)

این متد فقط وضعیت تراکنش را اعلام می‌کند و **نباید** برای تأیید استفاده شود.

```http
POST https://payment.zarinpal.com/pg/v4/payment/inquiry.json
Content-Type: application/json
```

| پارامتر | نوع | توضیح |
| --- | --- | --- |
| `merchant_id` | String | کد ۳۶ کاراکتری پذیرنده |
| `authority` | String | آتوریتی تراکنش |

`status` یکی از این مقادیر است: `VERIFIED`، `PAID`، `IN_BANK`، `FAILED`، `REVERSED`.

## پرداخت‌های تأییدنشده (unVerified)

لیست پرداخت‌های موفقی که `verify` روی آن‌ها اعمال نشده:

```http
POST https://payment.zarinpal.com/pg/v4/payment/unVerified.json
Content-Type: application/json
```

فقط `merchant_id` لازم است. پاسخ شامل `authorities` است (حداکثر ۱۰۰ تراکنش آخر) و هر آیتم `authority`، `amount`، `callback_url`، `referer` و `date` دارد.
