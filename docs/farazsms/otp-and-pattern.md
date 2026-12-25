---
title: ارسال با پترن و OTP فراز اس‌ام‌اس (Pattern)
topic: otp-and-pattern
keywords:
  - پترن
  - pattern
  - otp
  - کد تایید
  - attributes
  - فراز اس ام اس
---

# ارسال با پترن و OTP

پترن متن تأییدشده‌ای است که در پنل ساخته می‌شود. موقع ارسال فقط کد پترن، گیرنده و مقدار متغیرها را می‌فرستی. این روش برای کد تأیید و پیام خدماتی سریع‌تر و مطمئن‌تر است و روی خط خدماتی به شماره‌هایی که پیامک تبلیغاتی را بسته‌اند هم می‌رسد.

```http
POST https://api.farazsms.com/ws/v1/sms/pattern
Api-Key: YOUR_API_KEY
Content-Type: application/json
Accept: application/json
```

```json
{
  "code": "SJ3FgPrE0C",
  "attributes": {
    "var1": "1",
    "var2": "2"
  },
  "recipient": "09120000000",
  "line_number": "90008361",
  "number_format": "english"
}
```

| پارامتر | نوع | الزام | توضیح |
| --- | --- | --- | --- |
| `code` | string | بله | کد پترن تأییدشده در پنل |
| `recipient` | string | بله | یک گیرنده به شکل `09120000000` |
| `attributes` | object | بسته به پترن | نام متغیرهای پترن به مقدار رشته‌ای |
| `line_number` | string | بله | شمارهٔ خط فرستنده |
| `number_format` | string | بله | `english` یا `persian` |
| `schedule` | string | خیر | برای پترن معمولاً خالی یا `null` است |

در هر درخواست فقط یک `recipient` مجاز است. برای چند نفر درخواست‌ها را جدا بفرست.

## OTP

قالب OTP همان پترن است؛ یک متغیر برای کد بگذار و مقدار را در `attributes` بفرست:

```json
{
  "code": "YOUR_PATTERN_CODE",
  "recipient": "09120000000",
  "attributes": { "code": "12345" },
  "line_number": "90008361",
  "number_format": "english"
}
```

کد را در سرور خودت بساز، با زمان انقضای کوتاه نگه دار و بعد از ورود کاربر مقایسه کن.

## پاسخ موفق

```json
{
  "status": "success",
  "message": "",
  "data": {
    "id": 6976329,
    "type": "pattern",
    "status": "in-queue",
    "metadata": {},
    "schedule": null
  }
}
```

اگر پترن خدماتی (مثل OTP) از خط غیرخدماتی برود، پاسخ همچنان `status: success` می‌ماند ولی ممکن است فیلد اختیاری `warnings` بیاید:

```json
[
  {
    "code": "service_pattern_on_non_service_line",
    "message": "...",
    "remedy": "...",
    "suggested_lines": ["3000505", "90008361"]
  }
]
```

این فیلد را اگر بود بخوان و هرگز وجودش را اجباری فرض نکن. اپراتور پیام خط غیرخدماتی را تبلیغاتی حساب می‌کند؛ گیرندهٔ بسته‌کنندهٔ تبلیغات آن را نمی‌گیرد و وضعیت گزارش `blacklist` می‌شود. خط را خدماتی کن یا از خط خدماتی اشتراکی بفرست.

## مدیریت پترن‌ها

| کار | متد و مسیر |
| --- | --- |
| فهرست پترن‌ها | `GET /ws/v1/patterns` |
| جزئیات یک پترن | `GET /ws/v1/patterns/{code}` |
| ساخت پترن | `POST /ws/v1/patterns` |

نمونهٔ ساخت:

```json
{
  "text": "کد تایید شما %code% است",
  "description": "otp login",
  "share": 1,
  "website": "example.com",
  "category": 1,
  "vars": [{ "var": "code", "length": 6, "type": "int" }]
}
```

`category`: `1` برای OTP، `2` باشگاه مشتریان، `3` سفارش، `255` سایر. وضعیت پترن `pending`، `active` یا `rejected` است؛ تا `active` نشود ارسال نکن. در متن پترن متغیرها به شکل `%var%` نوشته می‌شوند.

## نمونهٔ اجرایی

```bash
curl --request POST \
  --url https://api.farazsms.com/ws/v1/sms/pattern \
  --header 'Api-Key: YOUR_API_KEY' \
  --header 'Content-Type: application/json' \
  --header 'Accept: application/json' \
  --data '{"code":"YOUR_PATTERN_CODE","recipient":"09120000000","attributes":{"code":"12345"},"line_number":"90008361","number_format":"english"}'
```

## نکات

- `code` باید از قبل در پنل ساخته و تأیید شده باشد.
- نام کلیدهای `attributes` باید دقیقاً با متغیرهای همان پترن یکی باشد.
- برای OTP خط خدماتی انتخاب کن تا پیام به لیست سیاه تبلیغات هم برسد.
- `Idempotency-Key` را برای retry امن بفرست.

## منابع رسمی

- <https://docs.farazsms.com>
- <https://farazsms.com/webservice/>
