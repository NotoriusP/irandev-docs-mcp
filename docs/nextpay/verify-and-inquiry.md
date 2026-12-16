---
title: تایید و استعلام تراکنش (Verify)
topic: verify-and-inquiry
keywords:
  - verify
  - gateway/verify
  - تایید تراکنش
  - Shaparak_Ref_Id
  - استعلام
  - مهلت 10 دقیقه
---

# تایید و استعلام تراکنش

## فراخوانی وریفای

```http
POST https://nextpay.org/nx/gateway/verify
Content-Type: application/json
```

```json
{
  "api_key": "b11ee9c3-d23d-414e-8b6e-f2370baac97b",
  "trans_id": "f7c07568-c6d1-4bee-87b1-4a9e5ed2e4c1",
  "amount": 74250,
  "currency": "IRT"
}
```

| پارامتر | نوع | الزام | توضیح |
| --- | --- | --- | --- |
| `api_key` | uuid | بله | کلید مجوزدهی |
| `trans_id` | uuid | بله | توکن تراکنش |
| `amount` | integer | بله | مبلغ؛ باید با مبلغ توکن یکی باشد |
| `currency` | string | خیر | `IRT` یا `IRR` |

## پاسخ موفق

```json
{
  "code": 0,
  "amount": 74250,
  "order_id": "85NX85s427",
  "card_holder": "5022-29**-****-5020",
  "customer_phone": "09121234567",
  "Shaparak_Ref_Id": "141196584609",
  "custom": { "productName": "Shoes752", "id": 52 },
  "created_at": "1397-01-01 14:16:17"
}
```

| فیلد | توضیح |
| --- | --- |
| `code` | `0` موفق؛ هر مقدار غیرصفر ناموفق است |
| `card_holder` | شمارهٔ کارت ماسک‌شده |
| `Shaparak_Ref_Id` | کد پیگیری شاپرک |
| `custom` | همان `custom_json_fields` که فرستادی |
| `created_at` | تاریخ شمسی و زمان تراکنش |

## مهلت ۱۰ دقیقه

وریفای باید حداکثر ۱۰ دقیقه بعد از بازگشت کاربر انجام شود. اگر دیرتر برسی، حتی با پرداخت موفق مبلغ به پرداخت‌کننده برمی‌گردد و `code` غیرصفر می‌گیری.

## نکات

- وریفای را **یک بار** صدا بزن؛ فراخوانی دوباره می‌تواند خطای تکراری بدهد.
- مبلغ ارسالی را با مبلغ سفارش مقایسه کن؛ مقدار بزرگ‌تر یا کوچک‌تر را قبول نکن.
- `order_id` در پاسخ باید همان سفارش خودت باشد.
