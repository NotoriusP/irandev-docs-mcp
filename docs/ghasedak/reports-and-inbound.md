---
title: وضعیت پیام و پیام‌های دریافتی (Reports)
topic: reports-and-inbound
keywords:
  - CheckSmsStatus
  - وضعیت پیامک
  - GetReceivedSmses
  - پیامک دریافتی
  - گزارش قاصدک
  - status
---

# وضعیت پیام و پیام‌های دریافتی

## وضعیت پیام‌های ارسالی

```http
GET https://gateway.ghasedak.me/rest/api/v1/WebService/CheckSmsStatus?Ids=2387931&Type=1
ApiKey: YOUR_API_KEY
```

| پارامتر | الزام | توضیح |
| --- | --- | --- |
| `Ids` | بله | شناسه‌ها جدا‌شده با ویرگول؛ هر فراخوانی حداکثر ۱۰۰ پیام |
| `Type` | بله | `1` برای `MessageId` و `2` برای `CheckId` |

خروجی هر پیام شامل `MessageId`، `ClientReferenceId`، `Message`، `LineNumber`، `Receptor`، `Status`، `Price` و `SendDate` است.

### کدهای وضعیت پیام

| کد | وضعیت |
| --- | --- |
| `0` | بدون وضعیت |
| `1` | لغو شده |
| `2` | لیست سیاه |
| `3` | تحویل به اپراتور |
| `4` | به گوشی نرسیده |
| `5` | رسیده به گوشی |
| `6` | ارسال با خطا |
| `7` | حالت خطایابی |
| `8` | نامشخص |

## پیام‌های دریافتی

```http
GET https://gateway.ghasedak.me/rest/api/v1/WebService/GetReceivedSmses?LineNumber=090000&IsRead=true
ApiKey: YOUR_API_KEY
```

| پارامتر | الزام | توضیح |
| --- | --- | --- |
| `LineNumber` | بله | شمارهٔ خط |
| `IsRead` | بله | `0` خوانده‌نشده، `1` خوانده‌شده |

هر فراخوانی حداکثر ۱۰۰ پیام برمی‌گرداند.

## نسخهٔ صفحه‌بندی‌شده

```http
GET https://gateway.ghasedak.me/rest/api/v1/WebService/GetReceivedSmsesPaging
  ?LineNumber=090000&IsRead=true&PageIndex=1&PageSize=50
```

پارامترهای اختیاری: `StartDate`، `EndDate`، `PageIndex` و `PageSize` (حداکثر ۲۰۰). خروجی شامل `TotalCount`، `TotalPages`، `HasNextPage` و `Items` است.

## اطلاعات حساب

```http
GET https://gateway.ghasedak.me/rest/api/v1/WebService/GetAccountInformation
ApiKey: YOUR_API_KEY
```

خروجی شامل `Credit`، `ExpireDate` و `Plan` است و برای بررسی اعتبار باقی‌مانده به کار می‌رود.

## نکات

- `MessageId` را بعد از ارسال ذخیره کن؛ برای وضعیت به آن نیاز داری.
- هر پیام دریافتی فقط یک بار در متدهای غیرصفحه‌بندی‌شده برمی‌گردد.
- زمان‌ها در خروجی با آفست ایران برمی‌گردند.
