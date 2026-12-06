---
title: درخواست پرداخت (Payment Request)
topic: payment-request
keywords:
  - درخواست پرداخت
  - payment request
  - authority
  - callback
  - merchant_id
---

# درخواست پرداخت

## ساخت درخواست

```http
POST https://payment.zarinpal.com/pg/v4/payment/request.json
Content-Type: application/json
Accept: application/json
```

| پارامتر | نوع | الزام | توضیح |
| --- | --- | --- | --- |
| `merchant_id` | String | بله | کد ۳۶ کاراکتری پذیرنده |
| `amount` | Integer | بله | مبلغ تراکنش |
| `currency` | String | خیر | `IRR` (ریال) یا `IRT` (تومان) |
| `description` | String | بله | توضیحات تراکنش (حداکثر ۵۰۰ کاراکتر) |
| `callback_url` | String | بله | صفحهٔ بازگشت پس از پرداخت |
| `referrer_id` | String | خیر | کد معرف |
| `metadata` | Object | خیر | شامل `mobile`، `email` و `order_id` |

## نمونه درخواست

```bash
curl -X POST \
  https://payment.zarinpal.com/pg/v4/payment/request.json \
  -H 'accept: application/json' \
  -H 'content-type: application/json' \
  -d '{
    "merchant_id": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
    "amount": 1000,
    "callback_url": "http://your-site.com/verify",
    "description": "Transaction description.",
    "metadata": {"mobile": "09121234567", "email": "info.test@gmail.com"}
  }'
```

## نمونه پاسخ

```json
{
  "data": {
    "code": 100,
    "message": "Success",
    "authority": "A0000000000000000000000000000wwOGYpd",
    "fee_type": "Merchant",
    "fee": 100
  },
  "errors": []
}
```

`errors` در پاسخ موفق آرایهٔ خالی است؛ در پاسخ خطا ممکن است آبجکت `{ code, message, validations? }` باشد. جزئیات در تاپیک `errors`.

## هدایت کاربر به درگاه

اگر `code` برابر `100` باشد و `authority` دریافت شد، کاربر را به این آدرس بفرست:

```text
https://payment.zarinpal.com/pg/StartPay/{authority}
```

## بازگشت از درگاه

پس از پرداخت، زرین‌پال کاربر را به `callback_url` برمی‌گرداند:

```text
http://www.yoursite.ir/?Authority=A0000000000000000000000000000wwOGYpd&Status=OK
```

`Status` دو مقدار دارد: `OK` (موفق) و `NOK` (ناموفق یا لغو شده).

## نکات و خطاهای رایج

- `callback_url` باید با دامنهٔ ثبت‌شدهٔ درگاه مطابقت داشته باشد، وگرنه خطای `-14` می‌گیری.
- `description` خالی یا بیشتر از ۵۰۰ کاراکتر باعث خطای `-9` می‌شود.
- مبلغ باید داخل بازهٔ مجاز درگاه باشد (خطای `-9`).
