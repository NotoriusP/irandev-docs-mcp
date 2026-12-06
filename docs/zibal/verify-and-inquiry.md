---
title: تأیید و استعلام (Verify & Inquiry)
topic: verify-and-inquiry
keywords:
  - تأیید
  - تایید
  - verify
  - inquiry
  - استعلام
  - refNumber
---

# تأیید و استعلام پرداخت

## تأیید پرداخت

```http
POST https://gateway.zibal.ir/v1/verify
Content-Type: application/json
```

```json
{
  "merchant": "zibal",
  "trackId": 15966442233311
}
```

پاسخ موفق:

```json
{
  "paidAt": "2018-03-25T23:43:01.053000",
  "amount": 1600,
  "result": 100,
  "status": 1,
  "refNumber": 12312,
  "description": "Hello World!",
  "cardNumber": "62741****44",
  "orderId": "2211",
  "message": "success"
}
```

| فیلد | توضیح |
| --- | --- |
| `result` | کد نتیجه (جدول در `errors.md`) |
| `status` | وضعیت پرداخت (جدول وضعیت‌ها) |
| `refNumber` | شمارهٔ مرجع تراکنش |
| `cardNumber` | شمارهٔ کارت ماسک‌شده |
| `amount` | مبلغ به ریال |
| `paidAt` | زمان پرداخت (ISO) |

- `result=100` تأیید موفق، `201` قبلاً تأیید شده، `202` پرداخت‌نشده یا ناموفق، `203` یعنی `trackId` نامعتبر.

## استعلام پرداخت

```http
POST https://gateway.zibal.ir/v1/inquiry
Content-Type: application/json
```

```json
{
  "merchant": "zibal",
  "trackId": 15966442233311
}
```

پاسخ علاوه بر فیلدهای بالا، `createdAt`، `verifiedAt` و `wage` (کارمزد به ریال) هم دارد. `result=100` یعنی گزارش با موفقیت ساخته شد.

## نکته

`verify` را یک بار برای هر تراکنش بزن؛ برای پایان دادن به جلسهٔ پرداخت لازم است. برای گزارش کامل از `inquiry` استفاده کن.
