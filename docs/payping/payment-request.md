---
title: ساخت پرداخت در پی‌پینگ (Create Payment)
topic: payment-request
keywords:
  - پی پینگ
  - ساخت پرداخت
  - paymentCode
  - clientRefId
  - returnUrl
  - تومان
---

# ساخت پرداخت

```http
POST https://api.payping.ir/v3/pay
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json
```

| پارامتر | توضیح |
| --- | --- |
| `amount` | مبلغ به تومان |
| `returnUrl` | آدرس بازگشت پس از پرداخت |
| `clientRefId` | شناسهٔ ارجاع پذیرنده (مثلاً شناسهٔ سفارش خودت)؛ برای تطبیق در callback استفاده می‌شود |

### نمونه درخواست

```bash
curl -X POST https://api.payping.ir/v3/pay \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer YOUR_TOKEN' \
  -d '{
    "amount": 72000,
    "returnUrl": "https://yourapiurl.com/callback",
    "clientRefId": "ORDER-101"
  }'
```

### نمونه پاسخ

```json
{
  "paymentCode": "PAYMENT_CODE",
  "url": "https://api.payping.ir/v3/pay/goto?code=PAYMENT_CODE",
  "amount": 72000
}
```

کد پرداخت (`paymentCode`) را کنار سفارش ذخیره کن و کاربر را به `url` ریدایرکت کن.

## پرداخت تسهیمی

پی‌پینگ پرداخت تسهیمی هم دارد؛ مسیر ساخت آن جدا از پرداخت عادی است و در همان مرجع API v3 مستند شده است. منطق کلی یکی است: ساخت درخواست، ریدایرکت کاربر، و verify بعد از بازگشت.

## نکات مهم

- مبلغ به تومان است؛ اگر مبلغ داخلی سیستمت به ریال است، قبل از ارسال تبدیلش کن.
- `clientRefId` را طوری انتخاب کن که در دیتابیس خودت یکتا و قابل جستجو باشد؛ در callback با همین مقدار سفارش را پیدا می‌کنی.

## منابع رسمی

- <https://docs.payping.ir/>
