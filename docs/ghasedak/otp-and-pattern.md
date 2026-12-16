---
title: OTP و ارسال با قالب (OTP & Pattern)
topic: otp-and-pattern
keywords:
  - قاصدک otp
  - SendOtpSMS
  - SendOtpWithParams
  - templateName
  - کد تایید
  - قالب پیامک
---

# OTP و ارسال با قالب

سرویس اعتبارسنجی قاصدک بدون نیاز به خط خدماتی، پیام‌های OTP را با بالاترین اولویت ارسال می‌کند. در متن قالب باید نام برند یا شرکت ذکر شود و حداقل یک پارامتر `%param1%` وجود داشته باشد.

## ارسال OTP با پارامترهای ساده

```http
POST https://gateway.ghasedak.me/rest/api/v1/WebService/SendOtpWithParams
ApiKey: YOUR_API_KEY
Content-Type: application/json
```

```json
{
  "receptors": [
    { "mobile": "09370000000", "clientReferenceId": "1" }
  ],
  "templateName": "test2",
  "param1": "12345",
  "isVoice": false,
  "udh": false
}
```

پارامترها از `param1` تا `param10` قابل استفاده‌اند.

## ارسال OTP جدید

```http
POST https://gateway.ghasedak.me/rest/api/v1/WebService/SendOtpSMS
```

```json
{
  "receptors": [
    { "mobile": "09190000000", "clientReferenceId": "1" }
  ],
  "templateName": "Test",
  "inputs": [
    { "param": "Company", "value": "Ghasedak" }
  ],
  "udh": true
}
```

| پارامتر | نوع | الزام | توضیح |
| --- | --- | --- | --- |
| `receptors` | array | بله | لیست گیرندگان با `mobile` و `clientReferenceId` |
| `templateName` | string | بله | نام قالب تعریف‌شده |
| `inputs` | array | بله | زوج‌های `param` و `value` |
| `sendDate` | string | خیر | زمان ارسال |
| `udh` | boolean | خیر | نوع ارسال ۱۶ یا ۸ بیتی |

پاسخ شامل `MessageBody`، `LineNumber`، `Items` (هر آیتم با `Receptor`، `Cost`، `MessageId` و `SendDate`) و `Cost` کل است.

## دریافت پارامترهای قالب

```http
GET https://gateway.ghasedak.me/rest/api/v1/WebService/GetOtpTemplateParameters?TemplateName=test
ApiKey: YOUR_API_KEY
```

خروجی شامل `Params` و `Message` است و به‌درد بررسی نام و تعداد پارامترهای قالب می‌خورد.

## نکات

- `templateName` باید از قبل در پنل ساخته شده باشد.
- در متن قالب از `%param1%`، `%param2%` و ... استفاده کن.
- `clientReferenceId` را یکتا بگذار تا وضعیت همان پیام را بعداً بتوانی بخوانی.
- اگر پلن رایگان داری، ارسال با خط خدماتی فقط به شمارهٔ خودت مجاز است؛ برای ارسال واقعی پلن را ارتقا بده.
