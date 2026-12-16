---
title: شروع کار با بازوی بله (Overview)
topic: overview
keywords:
  - بازو
  - بله
  - bale
  - tapi.bale.ai
  - botfather
  - توکن
---

# شروع کار با بازوی بله

«بازو» در بله معادل بات در تلگرام است. API بازوی بله بر پایهٔ **API بات تلگرام** طراحی شده و فقط تغییرات جزئی دارد. یعنی می‌توانی از همان کتابخانه‌های تلگرام در زبان‌های مختلف استفاده کنی.

## ساخت بازو

با بازوی پدر یعنی <https://ble.ir/botfather> در بله گفتگو کن و بازوی خودت را بساز. هنگام ساخت، یک توکن یکتا می‌گیری که شکلش شبیه این است:

```text
123456789:abcdIuZmK5qNEm2A1BhUaAg7MPJv1O9KCcBQB2ro
```

## آدرس پایه

```text
https://tapi.bale.ai/bot<token>/METHOD_NAME
```

مثال:

```text
https://tapi.bale.ai/bot123456789:abc.../getMe
```

## روش‌های ارسال پارامتر

- `GET` و `POST` هر دو پشتیبانی می‌شوند.
- پارامترها را می‌توانی به یکی از این چهار شکل بفرستی:
  - query string در URL
  - `application/x-www-form-urlencoded`
  - `application/json` (به‌جز آپلود فایل)
  - `multipart/form-data` (برای آپلود فایل)

## ساختار پاسخ

```json
{
  "ok": true,
  "result": { }
}
```

| فیلد | توضیح |
| --- | --- |
| `ok` | نتیجهٔ کلی درخواست |
| `result` | نتیجه در صورت موفقیت |
| `description` | توضیح متنی نتیجه |
| `error_code` | کد خطا در صورت شکست |
| `parameters` | در بعضی خطاها، اطلاعات کمکی برای مدیریت خودکار |

> API بازو به بزرگی و کوچکی حروف حساس نیست، اما همهٔ درخواست‌ها باید UTF-8 باشند.

## تاپیک‌ها

| نیاز | تاپیک |
| --- | --- |
| دریافت آپدیت‌ها و وبهوک | `updates-and-webhook` |
| ارسال پیام و دکمه | `send-message` |
| خطاها و نکات | `errors` |

## منابع رسمی

- <https://docs.bale.ai/>
- قالب‌بندی متن: <https://docs.bale.ai/markdown-formatting>
