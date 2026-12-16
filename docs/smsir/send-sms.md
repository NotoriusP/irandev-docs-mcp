---
title: ارسال پیامک با sms.ir (Send SMS)
topic: send-sms
keywords:
  - ارسال پیامک
  - send bulk
  - likeToLike
  - خط اختصاصی
  - خط خدماتی
  - ارسال زمان‌بندی شده
---

# ارسال پیامک

## ارسال گروهی

یک متن را به چند شماره می‌فرستد.

```http
POST https://api.sms.ir/v1/send/bulk
X-API-KEY: YOUR_API_KEY
Content-Type: application/json
```

```json
{
  "lineNumber": 30004505000017,
  "messageText": "متن پیامک",
  "mobiles": ["09120000000", "09190000000"],
  "sendDateTime": null
}
```

| پارامتر | نوع | الزام | توضیح |
| --- | --- | --- | --- |
| `lineNumber` | number | بله | شمارهٔ خط ارسال |
| `messageText` | string | بله | متن پیامک |
| `mobiles` | string[] | بله | حداکثر ۱۰۰ شماره در هر درخواست |
| `sendDateTime` | number | خیر | زمان ارسال به Unix Time؛ بین یک ساعت تا ۳۶۵ روز آینده |

پاسخ موفق:

```json
{
  "status": 1,
  "message": "موفق",
  "data": {
    "packId": "2b99e63c-9bf8-4a21-9bfe-3f72dc1b46f1",
    "messageIds": [86522023, 86522024],
    "cost": 2.0
  }
}
```

در `messageIds` ممکن است به‌جای شناسه، `0` یا `null` ببینی:

- `0` یعنی شماره در لیست سیاه است.
- `null` یعنی شمارهٔ متناظر نامعتبر است یا متن بیش از حد مجاز بوده.

## ارسال نظیر به نظیر

برای هر شماره یک متن جدا می‌فرستد. تعداد `mobiles` و `messageTexts` باید برابر باشد.

```http
POST https://api.sms.ir/v1/send/likeToLike
```

```json
{
  "lineNumber": "30004505000017",
  "messageTexts": ["متن اول", "متن دوم"],
  "mobiles": ["09120000000", "09190000000"]
}
```

پاسخ همان `packId`، `messageIds` و `cost` است.

## حذف ارسال زمان‌بندی‌شده

```http
DELETE https://api.sms.ir/v1/send/scheduled/{packId}
```

لغو فقط تا ۳ دقیقه مانده به زمان ارسال مجاز است. خروجی شامل `returnedCreditCount` و `smsCount` است.

## نکات

- خط اختصاصی برای پیامک‌های ساده و گروهی است؛ خط خدماتی برای OTP و اطلاع‌رسانی.
- اگر خط اختصاصی خدماتی نشده باشد، ارسال با متد Bulk به لیست سیاه نمی‌رود.
- شماره‌ها را با فرمت `09...` یا `989...` بفرست؛ نمونهٔ رسمی هر دو شکل را پذیرفته است.
