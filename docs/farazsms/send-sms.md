---
title: ارسال پیامک ساده با فراز اس‌ام‌اس (Send SMS)
topic: send-sms
keywords:
  - ارسال پیامک
  - sms/simple
  - line_number
  - recipients
  - selectedPhoneBooks
  - ارسال زمان‌بندی شده
---

# ارسال پیامک ساده

یک متن را به چند شماره یا به دفترچهٔ تلفن می‌فرستد. دقیقاً یکی از `recipients` یا `selectedPhoneBooks` را بفرست.

```http
POST https://api.farazsms.com/ws/v1/sms/simple
Api-Key: YOUR_API_KEY
Content-Type: application/json
Accept: application/json
```

## ارسال به شماره‌ها

```json
{
  "text": "متن پیام شما",
  "recipients": ["09120000000", "09120000002"],
  "line_number": "90008361",
  "number_format": "english"
}
```

| پارامتر | نوع | الزام | توضیح |
| --- | --- | --- | --- |
| `text` | string | بله | متن پیامک |
| `line_number` | string | بله | شمارهٔ خط فرستنده |
| `number_format` | string | بله | `english` یا `persian` |
| `recipients` | string[] | یکی از دو روش | شماره‌ها به شکل `09XXXXXXXXX`؛ حداقل یک مورد |
| `selectedPhoneBooks` | array | یکی از دو روش | ارسال به دفترچه؛ هر آیتم `id` دارد و `offset`/`limit` اختیاری است |
| `schedule` | string یا null | خیر | زمان آینده به وقت تهران؛ خالی یعنی همین حالا |

## ارسال به دفترچه تلفن

```json
{
  "text": "متن پیام شما",
  "selectedPhoneBooks": [
    { "id": 123 },
    { "id": 456, "offset": 0, "limit": 1000 }
  ],
  "line_number": "90008361",
  "number_format": "english"
}
```

## پاسخ موفق

```json
{
  "status": "success",
  "message": "",
  "data": {
    "id": 6976329,
    "type": "simple",
    "status": "in-queue",
    "metadata": {},
    "schedule": null
  }
}
```

`data.id` شناسهٔ درخواست ارسال است؛ آن را ذخیره کن تا بعداً با `GET /ws/v1/send_request/{id}` و `/items` وضعیت را بخوانی.

وضعیت کلی درخواست یکی از این‌هاست: `init`، `pending-approval`، `insufficient-balance`، `cancelled`، `rejected`، `in-queue`، `sent`.

## ارسال با متغیر برای هر گیرنده

اگر هر شماره متن جدا می‌خواهد از `POST /ws/v1/sms/keywords` استفاده کن. متغیرها در متن به شکل `%name%` نوشته می‌شوند:

```json
{
  "text": "سلام %name% کد شما %code% است",
  "recipients": [
    { "mobile": "09120000000", "name": "علی", "code": "1234" }
  ],
  "line_number": "90008361",
  "number_format": "english"
}
```

## نمونهٔ اجرایی

```bash
curl --request POST \
  --url https://api.farazsms.com/ws/v1/sms/simple \
  --header 'Api-Key: YOUR_API_KEY' \
  --header 'Content-Type: application/json' \
  --header 'Accept: application/json' \
  --header 'Idempotency-Key: a1b2c3d4-0000-1111-2222-abcdef123456' \
  --data '{"text":"سفارش شما ثبت شد","recipients":["09120000000"],"line_number":"90008361","number_format":"english"}'
```

## نکات

- برای OTP و پیام خدماتی از پترن استفاده کن (تاپیک `otp-and-pattern`)؛ ارسال ساده برای متن آزاد است.
- `Idempotency-Key` را برای هر ارسال یک UUID تازه بگذار؛ تکرار همان کلید تا ۲۴ ساعت همان پاسخ را برمی‌گرداند.
- `schedule` اگر آمده باشد باید زمان آینده باشد.
- خط فرستنده باید مال حساب تو باشد؛ فهرست را از `GET /ws/v1/lines/accessible` بگیر.

## منابع رسمی

- <https://docs.farazsms.com>
- <https://farazsms.com/webservice/>
