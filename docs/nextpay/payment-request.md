---
title: ایجاد تراکنش و هدایت کاربر (Payment Request)
topic: payment-request
keywords:
  - ایجاد توکن
  - gateway/token
  - trans_id
  - callback_uri
  - allowed_card
  - custom_json_fields
---

# ایجاد تراکنش و هدایت کاربر

## ۱. ایجاد توکن

```http
POST https://nextpay.org/nx/gateway/token
Content-Type: application/json
```

```json
{
  "api_key": "b11ee9c3-d23d-414e-8b6e-f2370baac97b",
  "order_id": "85NX85s427",
  "amount": 74250,
  "callback_uri": "https://yourWebsite.com/callback",
  "currency": "IRT",
  "customer_phone": "09121234567",
  "custom_json_fields": { "productName": "Shoes752", "id": 52 },
  "payer_name": "احمد احمدی",
  "payer_desc": "خرید کفش",
  "allowed_card": "6104331111117890"
}
```

| پارامتر | نوع | الزام | توضیح |
| --- | --- | --- | --- |
| `api_key` | uuid | بله | کلید مجوزدهی |
| `order_id` | string | بله | شماره سفارش شما |
| `amount` | integer | بله | مبلغ؛ پیش‌فرض تومان |
| `callback_uri` | URL | بله | آدرس بازگشت |
| `currency` | string | خیر | `IRT` یا `IRR` |
| `customer_phone` | numeric | خیر | اگر کارت کاربر نزد بانک ذخیره باشد، ورود کارت لازم نمی‌شود |
| `custom_json_fields` | json | خیر | اطلاعات دلخواه که در پاسخ وریفای برمی‌گردد |
| `payer_name` | string | خیر | نام پرداخت‌کننده |
| `payer_desc` | string | خیر | توضیح دلخواه |
| `auto_verify` | string | خیر | `yes` برای تایید خودکار بدون وریفای |
| `allowed_card` | string | خیر | فقط این شماره کارت پذیرفته شود؛ خالی یعنی همه |

پاسخ:

```json
{ "code": -1, "trans_id": "f7c07568-c6d1-4bee-87b1-4a9e5ed2e4c1" }
```

`code: -1` یعنی توکن صادر شد و `trans_id` آمادهٔ استفاده است. هر کد دیگری یعنی خطا.

## ۲. هدایت کاربر به صفحهٔ بانک

```text
https://nextpay.org/nx/gateway/payment/{trans_id}
```

فقط `trans_id` را در انتهای مسیر بگذار و کاربر را ریدایرکت کن.

## ۳. بازگشت کاربر (Callback)

نکست پی با متد `GET` کاربر را به `callback_uri` برمی‌گرداند و این پارامترها را می‌فرستد:

| پارامتر | نوع | نمونه |
| --- | --- | --- |
| `trans_id` | uuid | `f7c07568-c6d1-4bee-87b1-4a9e5ed2e4c1` |
| `order_id` | string | `85NX85s427` |
| `amount` | integer | `74250` |

این سه مقدار را بگیر و برای تایید به مرحلهٔ بعد برو.

## نکات

- `order_id` را یکتا نگه دار؛ تراکنش تکراری با همین شناسه رد می‌شود.
- `custom_json_fields` باید JSON معتبر باشد؛ در غیر این صورت خطای `-28` می‌گیری.
- اگر `auto_verify` روشن باشد، کالبک قطعاً به وریفای نیاز ندارد؛ ولی پیگیری نتیجه سخت‌تر می‌شود.
