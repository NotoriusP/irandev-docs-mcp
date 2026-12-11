---
title: درخواست پرداخت آیدی‌پی (Payment Request)
topic: payment-request
keywords:
  - آیدی پی
  - درخواست پرداخت
  - request
  - order_id
  - callback
  - link
---

# درخواست پرداخت

```http
POST https://api.idpay.ir/v1.1/payment
X-API-KEY: YOUR_API_KEY
Content-Type: application/json
```

| پارامتر | نوع | الزام | توضیح |
| --- | --- | --- | --- |
| `order_id` | string | بله | شماره سفارش پذیرنده؛ حداکثر ۵۰ کاراکتر |
| `amount` | integer | بله | مبلغ به ریال |
| `callback` | string | بله | آدرس بازگشت پرداخت |
| `name` | string | خیر | نام خریدار |
| `phone` | string | خیر | شماره موبایل خریدار |
| `mail` | string | خیر | ایمیل خریدار |
| `desc` | string | خیر | توضیحات سفارش |

### نمونه درخواست

```bash
curl -X POST https://api.idpay.ir/v1.1/payment \
  -H 'Content-Type: application/json' \
  -H 'X-API-KEY: YOUR_API_KEY' \
  -H 'X-SANDBOX: 1' \
  -d '{
    "order_id": "101",
    "amount": 100000,
    "name": "مشتری",
    "phone": "09120000000",
    "callback": "https://yourapiurl.com/callback.php"
  }'
```

### نمونه پاسخ

```json
{
  "id": "d2e353189823079e1e4181772cff5292",
  "link": "https://idpay.ir/p/ws-..."
}
```

- `id`: شناسهٔ تراکنش؛ برای verify و inquiry نگهش دار.
- `link`: آدرسی که باید کاربر را به آن ریدایرکت کنی.

## نکات مهم

- مبلغ را به ریال بفرست (تومان × ۱۰).
- `callback` باید با دامنهٔ ثبت‌شدهٔ وب‌سرویس یکی باشد، مگر در حالت sandbox.
- تا قبل از verify، پرداخت را نهایی حساب نکن.

## منابع رسمی

- <https://idpay.ir/web-service/v1.1/>
