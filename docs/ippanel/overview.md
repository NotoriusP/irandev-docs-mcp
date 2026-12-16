---
title: شروع کار با IPPanel Edge (Overview)
topic: overview
keywords:
  - آی پی پنل
  - ippanel
  - edge.ippanel.com
  - access key
  - Authorization
  - ساختار پاسخ
---

# شروع کار با IPPanel Edge

IPPanel مجموعه‌ای از سرویس‌های پیامکی است. نسخهٔ جدید API آن **Edge** نام دارد و روی `https://edge.ippanel.com/v1` سرو می‌شود.

## آدرس پایه و احراز هویت

```text
https://edge.ippanel.com/v1
```

همهٔ درخواست‌ها توکن را در هدر `Authorization` می‌خواهند:

```http
Authorization: YOUR_TOKEN_HERE
Content-Type: application/json
```

### ساخت توکن

به پنل کاربری برو، از منوی **Developers → Access Keys** یک کلید بساز و همان را در هدر بگذار.

> بخش Authentication در مستندات رسمی فقط برای ری‌سلرهایی است که می‌خواهند جریان ورود کاربر نهایی را در سیستم خودشان پیاده کنند. برای استفادهٔ معمولی، همان Access Key کافی است.

## ساختار پاسخ

پاسخ‌ها همیشه دو بخش `data` و `meta` دارند:

```json
{
  "data": { "message_outbox_ids": [1123544244] },
  "meta": {
    "status": true,
    "message": "انجام شد",
    "message_parameters": [],
    "message_code": "200-1"
  }
}
```

- `meta.status` نتیجهٔ کلی است.
- `meta.message_code` شکل `HTTP-کد` دارد؛ مثل `200-1` یا `400-2`.
- `meta.errors` در خطاهای اعتبارسنجی پر می‌شود.

## تاپیک‌ها

| نیاز | تاپیک |
| --- | --- |
| ارسال معمولی و زمان‌بندی‌شده | `send-sms` |
| ارسال با قالب و OTP | `pattern-and-otp` |
| گزارش ارسال‌ها | `reports` |
| خطاها | `errors` |

## منابع رسمی

- <https://ippanelcom.github.io/Edge-Document/>
- نسخهٔ فارسی: <https://ippanelcom.github.io/Edge-Document/fa/docs/>
