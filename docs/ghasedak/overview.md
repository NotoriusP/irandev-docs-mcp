---
title: شروع کار با وب سرویس قاصدک (Overview)
topic: overview
keywords:
  - قاصدک
  - ghasedak
  - وب سرویس پیامک
  - gateway.ghasedak.me
  - ApiKey
  - ارسال پیامک
---

# شروع کار با وب سرویس قاصدک

قاصدک یک سرویس پیامکی ایرانی با REST API است. ارسال تکی، گروهی، نظیر به نظیر، OTP، وضعیت پیام و پیام‌های دریافتی از طریق همین API انجام می‌شود.

## آدرس پایه و احراز هویت

```text
https://gateway.ghasedak.me/rest/api/v1/WebService
```

کلید API را در **هدر** درخواست بفرست:

```http
ApiKey: YOUR_API_KEY
Content-Type: application/json
```

## ساختار پاسخ

همهٔ متدها یک پاسخ یکدست دارند:

```json
{
  "Data": {},
  "IsSuccess": true,
  "StatusCode": 200,
  "Message": "با موفقیت انجام شد"
}
```

- `IsSuccess` نتیجهٔ کلی است.
- `StatusCode` کد وضعیت سرویس است.
- `Message` توضیح فارسی وضعیت است.
- `Data` می‌تواند شیء، آرایه یا خالی باشد.

## تاریخ و زمان

پارامترهای `sendDate` از نوع date-time هستند و در نمونه‌های رسمی به فرمت ISO-8601 ارسال می‌شوند؛ مثل `2024-07-03T07:22:15.842Z`. خروجی‌ها معمولاً با آفست ایران (`+03:30`) برمی‌گردند.

## تاپیک‌ها

| نیاز | تاپیک |
| --- | --- |
| ارسال تکی، گروهی و نظیر به نظیر | `send-sms` |
| OTP با قالب و پارامتر | `otp-and-pattern` |
| وضعیت پیام و پیام‌های دریافتی | `reports-and-inbound` |
| خطاها و نکات عملیاتی | `errors` |

## منابع رسمی

- <https://ghasedak.me/docs>
