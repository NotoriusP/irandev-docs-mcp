---
title: ارسال پیامک (Send SMS)
topic: send-sms
keywords:
  - ارسال پیامک
  - send sms
  - sendarray
  - status
  - messageid
---

# ارسال پیامک

## ارسال ساده (Send)

```http
GET https://api.kavenegar.com/v1/{API-KEY}/sms/send.json?receptor=09121234567&message=test
```

| پارامتر | الزام | نوع | توضیح |
| --- | --- | --- | --- |
| `receptor` | بله | String | شمارهٔ گیرنده‌ها؛ چند شماره را با ویرگول جدا کن |
| `message` | بله | String | متن پیامک |
| `sender` | خیر | String | خط فرستنده (پیش‌فرض: خط حساب) |
| `date` | خیر | UnixTime | زمان ارسال |
| `type` | خیر | String | نوع نمایش پیام (فقط خطوط 3000) |
| `localid` | خیر | Long | شناسهٔ محلی برای جلوگیری از ارسال تکراری |
| `hide` | خیر | byte | `1` برای مخفی‌کردن شمارهٔ گیرنده در پنل |
| `tag` | خیر | String | نام تگ (فقط حروف و اعداد انگلیسی) |
| `policy` | خیر | String | نام جریان ارسال |
| `mediaid` | خیر | Guid | شناسهٔ رسانه |

پاسخ `entries` آرایه‌ای از رکوردها با `messageid`، `message`، `status`، `statustext`، `sender`، `receptor`، `date` و `cost` است.

## ارسال گروهی (SendArray)

```http
POST https://api.kavenegar.com/v1/{API-KEY}/sms/sendarray.json
```

- فقط با متد `POST`.
- `receptor`، `sender` و `message` آرایه هستند و طول هر سه باید برابر باشد (`419`).

## وضعیت تحویل (Status)

```http
GET https://api.kavenegar.com/v1/{API-KEY}/sms/status.json?messageid=85463238,85463239
```

- هر فراخوانی حداکثر ۵۰۰ شناسه.
- فقط ۴۸ ساعت گذشته قابل دریافت است؛ بعد از آن `status=100`.
- `status` هر پیام در جدول وضعیت‌ها (`errors.md`) توضیح داده شده است.

## نکات

- اگر `sender` نفرستی، خط پیش‌فرض حساب استفاده می‌شود.
- محدودیت ۲۰۰ گیرنده در هر فراخوانی ارسال (`414`).
- تاریخ‌ها UnixTime هستند.
