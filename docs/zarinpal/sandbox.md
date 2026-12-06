---
title: سرویس تست (Sandbox)
topic: sandbox
keywords:
  - sandbox
  - سندباکس
  - تست
  - mock
  - payment
---

# سرویس تست (Sandbox)

برای تست بدون پرداخت واقعی، فقط دامنهٔ سرویس‌ها را عوض کن:

```text
https://payment.zarinpal.com/...
```

به:

```text
https://sandbox.zarinpal.com/...
```

## تفاوت‌ها

- `merchant_id` در sandbox می‌تواند هر رشتهٔ UUID دلخواه باشد.
- همهٔ `authority`های sandbox با حرف `S` شروع می‌شوند.
- هیچ مبلغ واقعی جابه‌جا نمی‌شود.

## مثال

```http
POST https://sandbox.zarinpal.com/pg/v4/payment/request.json
Content-Type: application/json
```

```json
{
  "merchant_id": "00000000-0000-0000-0000-000000000000",
  "amount": 1000,
  "callback_url": "http://localhost:3000/verify",
  "description": "Sandbox test"
}
```
