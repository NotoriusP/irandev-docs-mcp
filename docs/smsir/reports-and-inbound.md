---
title: گزارش‌ها و پیامک‌های دریافتی (Reports)
topic: reports-and-inbound
keywords:
  - گزارش پیامک
  - deliveryState
  - packId
  - پیامک دریافتی
  - receive latest
  - گزارش ارسال
---

# گزارش‌ها و پیامک‌های دریافتی

## وضعیت یک پیامک

```http
GET https://api.sms.ir/v1/send/{messageId}
X-API-KEY: YOUR_API_KEY
```

پاسخ:

```json
{
  "status": 1,
  "message": "موفق",
  "data": {
    "messageId": 89545112,
    "mobile": 9120000000,
    "messageText": "متن پیامک",
    "sendDateTime": 1628683626,
    "lineNumber": 30004505000017,
    "cost": 1.0,
    "deliveryState": 1,
    "deliveryDateTime": 1628683629
  }
}
```

`deliveryState` و `deliveryDateTime` تا قبل از دریافت وضعیت دلیوری می‌توانند `null` باشند.

## گزارش مجموعه‌های ارسال

| کار | متد و مسیر |
| --- | --- |
| مجموعه‌های ارسال امروز | `GET /v1/send/pack` |
| جزئیات یک مجموعه | `GET /v1/send/pack/{packId}` |
| ارسال‌های امروز | `GET /v1/send/live` |
| آرشیو ارسال‌ها | `GET /v1/send/archive?fromDate=...&toDate=...` |

صفحه‌بندی با `pageNumber` و `pageSize` انجام می‌شود؛ `pageSize` حداکثر ۱۰۰ است. `fromDate` و `toDate` هم Unix Time هستند.

## پیامک‌های دریافتی

| کار | متد و مسیر | نکته |
| --- | --- | --- |
| تازه‌ترین دریافتی‌ها | `GET /v1/receive/latest?count=50` | هر پیام فقط یک‌بار برمی‌گردد |
| دریافتی‌های امروز | `GET /v1/receive/live` | خوانده‌شده و خوانده‌نشده |
| آرشیو دریافتی‌ها | `GET /v1/receive/archive` | با `fromDate` و `toDate` |

خروجی هر پیام دریافتی شامل `receiveReturnId`، `messageText`، `number`، `mobile` و `receivedDateTime` است.

## اعتبار و خطوط

متدهای دریافت اعتبار فعلی و لیست خطوط آمادهٔ ارسال در همان بخش «تنظیمات» مستندات رسمی آمده‌اند و هر دو `GET` هستند. خروجی اعتبار یک عدد اعشاری و خروجی خطوط آرایه‌ای از شماره‌هاست.

## نکات

- برای گزارش‌های روزانه از `live` استفاده کن؛ داده‌های قدیمی‌تر در `archive` هستند.
- زمان‌ها Unix Time و UTC هستند.
- `messageId` را بعد از هر ارسال در دیتابیس خودت ذخیره کن تا بعداً وضعیت دلیوری را بتوانی بخوانی.
