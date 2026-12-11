---
title: تأیید و استعلام تراکنش آیدی‌پی (Verify & Inquiry)
topic: verify-and-inquiry
keywords:
  - آیدی پی
  - verify
  - تأیید پرداخت
  - inquiry
  - استعلام
  - status
---

# تأیید پرداخت

بعد از بازگشت کاربر به `callback`، فقط اگر وضعیت بازگشت موفق بود `verify` بزن. وضعیت نهایی را verify مشخص می‌کند، نه خود callback.

```http
POST https://api.idpay.ir/v1.1/payment/verify
X-API-KEY: YOUR_API_KEY
Content-Type: application/json
```

```json
{
  "id": "TRANSACTION_ID",
  "order_id": "101"
}
```

| پارامتر | توضیح |
| --- | --- |
| `id` | شناسهٔ تراکنش که در مرحلهٔ درخواست پرداخت گرفتی |
| `order_id` | همان شماره سفارشی که موقع ساخت پرداخت فرستادی |

پاسخ موفق شامل اطلاعاتی مثل `status`، `amount` و `track_id` است. `status` وضعیت تراکنش را نشان می‌دهد؛ برای کدهای کامل وضعیت به جدول رسمی «وضعیت تراکنش» در راهنمای API آیدی‌پی نگاه کن.

## استعلام (Inquiry)

برای وقتی که نتیجهٔ verify را نگرفته‌ای یا می‌خواهی وضعیت یک تراکنش را دوباره بپرسی، از endpoint استعلام استفاده کن:

```http
POST https://api.idpay.ir/v1.1/payment/inquiry
X-API-KEY: YOUR_API_KEY
Content-Type: application/json
```

با `id` و `order_id` تراکنش، جزئیات و وضعیت فعلی آن برمی‌گردد. از inquiry برای تطبیق تراکنش‌های پرداخت‌شده‌ای استفاده کن که callbackشان به سرورت نرسیده است — ولی تحویل کالا را فقط بعد از verify موفق انجام بده.

## نکات مهم

- مقادیر `amount` و `order_id` پاسخ verify را با سفارش خودت تطبیق بده؛ به مبلغ ارسالی از سمت کاربر اعتماد نکن.
- یک تراکنش را دوبار تحویل نده: نتیجهٔ verify موفق را با `track_id` در دیتابیس خودت یکتا کن.

## منابع رسمی

- <https://idpay.ir/web-service/v1.1/>
