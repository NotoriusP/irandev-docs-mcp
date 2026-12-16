---
title: ارسال با قالب و OTP (Pattern)
topic: pattern-and-otp
keywords:
  - pattern
  - قالب
  - code
  - params
  - otp
  - phonebook
  - جایگذاری
---

# ارسال با قالب (Pattern)

در حالت `pattern` متن پیام از قبل در پنل به‌صورت «کد قالب» ذخیره شده و تو فقط مقادیر متغیرها را می‌فرستی.

```http
POST https://edge.ippanel.com/v1/api/send
Authorization: YOUR_TOKEN_HERE
Content-Type: application/json
```

```json
{
  "sending_type": "pattern",
  "from_number": "+983000505",
  "code": "xxxxxxxxxxxxxxx",
  "recipients": ["+989120000000"],
  "params": {
    "code": "12345"
  }
}
```

| پارامتر | نوع | الزام | توضیح |
| --- | --- | --- | --- |
| `sending_type` | string | بله | `pattern` |
| `from_number` | string | بله | شمارهٔ فرستنده به E.164 |
| `code` | string | بله | کد قالب تعریف‌شده در پنل |
| `recipients` | array | بله | فقط **یک** گیرنده مجاز است |
| `params` | object | بله | کلیدها باید با جایگزین‌های همان قالب یکی باشند |
| `phonebook` | object | خیر | افزودن گیرنده به دفترچه تلفن |

## ارسال OTP

قالب OTP تفاوتی با قالب معمولی ندارد؛ یک قالب با جایگزین کد بساز و مقدارش را بفرست:

```json
{
  "sending_type": "pattern",
  "from_number": "+983000505",
  "code": "otp-login",
  "recipients": ["+989120000000"],
  "params": { "code": "482913" }
}
```

پاسخ همان `message_outbox_ids` است.

## افزودن گیرنده به دفترچه تلفن

```json
{
  "phonebook": {
    "id": 1234,
    "name": "سعید محمدی",
    "pre": "mr",
    "email": "saeed@gmail.com",
    "options": { "456": "1970/01/01" }
  }
}
```

| فیلد | الزام | توضیح |
| --- | --- | --- |
| `id` | بله | شناسهٔ دفترچه |
| `name` | خیر | نام مخاطب |
| `pre` | خیر | پیشوند مثل `mr` یا `ms` |
| `email` | خیر | ایمیل مخاطب |
| `options` | خیر | کلید = شناسهٔ فیلد سفارشی، مقدار = داده |

## نکات

- فقط یک گیرنده در هر درخواست `pattern` مجاز است؛ برای چند نفر درخواست‌ها را جدا بفرست.
- اگر ظرفیت دفترچه تلفن پر باشد، پیام ارسال می‌شود ولی مخاطب اضافه نمی‌شود.
- کلیدهای `params` حساس به نام‌اند؛ نام دقیق جایگزین در قالب را از پنل بردار.
