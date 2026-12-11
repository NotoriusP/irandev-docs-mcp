---
title: اطلاعات تراکنش و تأیید پرداخت وندار (Verify & Inquiry)
topic: verify-and-inquiry
keywords:
  - وندار
  - verify
  - تأیید تراکنش
  - transaction
  - transId
  - cid
  - refnumber
---

# دریافت اطلاعات تراکنش (اختیاری)

اگر قبل از نهایی‌کردن می‌خواهی اطلاعات تراکنش را ببینی (مثلاً هش شماره کارت):

```http
POST https://ipg.vandar.io/api/v3/transaction
Content-Type: application/json

{ "api_key": "YOUR_API_KEY", "token": "PAYMENT_TOKEN" }
```

- گرفتن این اطلاعات به‌هیچ‌وجه به معنی انجام تراکنش نیست؛ تحویل را فقط بعد از verify انجام بده.
- فیلدهای مهم پاسخ: `amount`، `transId` (شناسهٔ یکتای پرداخت)، `refnumber` (رسید دیجیتال یکتا)، `trackingCode`، `factorNumber`، `cardNumber` (ماسک‌شده)، `CID` (هش SHA256 شماره کارت)، `createdAt` و `paymentDate`.
- `code` وضعیت تراکنش است: `0` اطلاعات اشتباه، `1` منتظر تأیید، `2` قبلاً تأیید شده، `3` منقضی شده (مهلت تأیید ۲۰ دقیقه از انتقال به صفحهٔ پرداخت)، `4` ناموفق و نتیجه قبلاً اعلام شده است.
- اگر کارمزد را خریدار می‌دهد، `amount` ممکن است از مبلغ ارسالی تو بیشتر باشد؛ برای تطبیق، مبلغ سفارش خودت را با `factorNumber` چک کن.

# تأیید تراکنش (Verify)

```http
POST https://ipg.vandar.io/api/v3/verify
Content-Type: application/json

{ "api_key": "YOUR_API_KEY", "token": "PAYMENT_TOKEN" }
```

- verify برای هر تراکنش **فقط یک بار** پاسخ قطعی می‌دهد.
- پاسخ موفق شامل `transId`، `amount`، `realAmount` (مبلغی که به کیف پولت اضافه شده)، `wage` (کارمزد)، `factorNumber`، `mobile`، `cardNumber`، `cid` و `message: "ok"` است.
- در خطاها: `status=2` یعنی تراکنش قبلاً verify شده و `status=3` یعنی مهلت ۲۰ دقیقه‌ای تأیید گذشته است.

## منابع رسمی

- <https://docs.vandar.io/>
- <https://vandarpay.github.io/docs/ipg/#step-3>
- <https://vandarpay.github.io/docs/ipg/#step-4>
