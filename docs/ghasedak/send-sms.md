---
title: ارسال پیامک با قاصدک (Send SMS)
topic: send-sms
keywords:
  - ارسال تکی
  - ارسال گروهی
  - SendSingleSMS
  - SendBulkSMS
  - SendPairToPairSMS
  - clientReferenceId
---

# ارسال پیامک

## ارسال تکی

```http
POST https://gateway.ghasedak.me/rest/api/v1/WebService/SendSingleSMS
ApiKey: YOUR_API_KEY
Content-Type: application/json
```

```json
{
  "sendDate": "2024-07-03T07:22:15.842Z",
  "lineNumber": "210002100",
  "receptor": "09120000000",
  "message": "متن پیامک",
  "clientReferenceId": "order-1001",
  "udh": true
}
```

| پارامتر | نوع | الزام | توضیح |
| --- | --- | --- | --- |
| `lineNumber` | string | بله | شمارهٔ فرستنده؛ اگر خالی بماند خط با اولویت بالاتر انتخاب می‌شود |
| `receptor` | string | بله | شمارهٔ گیرنده |
| `message` | string | بله | متن پیام |
| `sendDate` | string | خیر | زمان ارسال؛ خالی یعنی همین حالا |
| `clientReferenceId` | string | خیر | شناسهٔ یکتای شما برای پیگیری |
| `udh` | boolean | خیر | نوع ارسال ۱۶ یا ۸ بیتی؛ فقط برای اپراتور آسیاتک |

پاسخ شامل `MessageId`، `Receptor`، `LineNumber`، `Cost`، `Message` و `SendDate` است.

## ارسال گروهی

```http
POST https://gateway.ghasedak.me/rest/api/v1/WebService/SendBulkSMS
```

```json
{
  "lineNumber": "210002100",
  "receptors": ["09390000000", "09960000000"],
  "message": "متن گروهی",
  "clientReferenceId": "campaign-1",
  "isVoice": false,
  "udh": true
}
```

پاسخ برای هر گیرنده یک `MessageId` جدا برمی‌گرداند:

```json
{
  "Data": {
    "Cost": 3537,
    "LineNumber": "210002100",
    "Receptors": [
      { "Receptor": "09390000000", "MessageId": "4248" },
      { "Receptor": "09960000000", "MessageId": "4249" }
    ],
    "Message": "متن گروهی",
    "SendDate": "2024-07-09T14:01:36.6632614+03:30"
  },
  "IsSuccess": true,
  "StatusCode": 200,
  "Message": "با موفقیت انجام شد"
}
```

## ارسال نظیر به نظیر

برای هر گیرنده یک متن جدا می‌فرستد:

```http
POST https://gateway.ghasedak.me/rest/api/v1/WebService/SendPairToPairSMS
```

```json
{
  "items": [
    {
      "lineNumber": "210002100",
      "receptor": "09120000000",
      "message": "متن اول",
      "clientReferenceId": "1",
      "sendDate": "2024-07-03T13:07:58.793Z"
    }
  ],
  "udh": true
}
```

## نکات

- `lineNumber` اگر خالی بماند، سرویس از بین خطوط اختصاصی شما خط با اولویت بالاتر را انتخاب می‌کند.
- `clientReferenceId` را یکتا بگذار تا بعداً با متد `CheckSmsStatus` همان پیام را پیدا کنی.
- پیام صوتی با `isVoice: true` در ارسال گروهی فعال می‌شود.
- برای ارسال به شماره‌های خارج از ایران، کد کشور را با دو صفر بفرست.
