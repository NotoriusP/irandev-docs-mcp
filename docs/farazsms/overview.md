---
title: شروع کار با وب سرویس فراز اس‌ام‌اس (Overview)
topic: overview
keywords:
  - فراز اس ام اس
  - farazsms
  - وب سرویس پیامک
  - api.farazsms.com
  - Api-Key
  - ارسال پیامک
---

# شروع کار با وب سرویس فراز اس‌ام‌اس

فراز اس‌ام‌اس یک پنل پیامکی ایرانی با REST API نسخهٔ ۱ است. ارسال ساده، ارسال با پترن (OTP)، موجودی حساب، خطوط فرستنده، گزارش ارسال و پیامک‌های دریافتی از طریق همین API انجام می‌شود.

## آدرس پایه و هدرها

```text
https://api.farazsms.com
```

همهٔ مسیرها زیر `/ws/v1` هستند. کلید را فقط در هدر بفرست؛ نام هدر را دقیقاً `Api-Key` بنویس:

```http
Api-Key: YOUR_API_KEY
Content-Type: application/json
Accept: application/json
```

| هدر | مقدار | کاربرد |
| --- | --- | --- |
| `Api-Key` | کلید دسترسی ساخته‌شده در پنل | احراز هویت همهٔ متدهای وب‌سرویس |
| `Content-Type` | `application/json` | بدنهٔ JSON |
| `Accept` | `application/json` | فرمت خروجی |
| `Idempotency-Key` | UUID تازه، ۸ تا ۱۲۸ نویسه از حروف، عدد و `._:-` | جلوگیری از ارسال و هزینهٔ دوباره هنگام retry |

کلید را در پنل، بخش «خدمات و وب‌سرویس ← لیست کلیدهای دسترسی» بساز. کلید را در query string نفرست و در کد سمت مرورگر یا اپ موبایل قرار نده.

احراز هویت وب‌سرویس فقط با همین هدر `Api-Key` است.

## ساختار پاسخ

همهٔ متدها یک پاکت یکدست برمی‌گردانند:

```json
{
  "status": "success",
  "message": "",
  "data": {}
}
```

- `status` برابر `success` یا `error` است.
- `message` توضیح وضعیت است و اغلب رشتهٔ خالی می‌ماند.
- `data` بسته به متد شیء، عدد یا `null` است.

اگر کلید نباشد پاسخ `401` با `"message": "Auth required"` می‌آید. اگر کلید نامعتبر باشد `"message": "Api-Key not valid"` است.

## فرمت شماره‌ها

- گیرنده را به شکل `09120000000` بفرست (۱۱ رقم، با `09`، ارقام انگلیسی).
- `line_number` شمارهٔ خط فرستنده است؛ رقم‌های همان خط را بدون `+` بنویس، مثل `90008361`.
- `number_format` یکی از `english` یا `persian` است و رقم‌های داخل متن را یکدست می‌کند.

شمارهٔ خط معتبر را از `GET /ws/v1/lines/accessible` بگیر.

## SDKها و بسته‌های رسمی

| زبان | نصب |
| --- | --- |
| PHP | `composer require farazsms/php` |
| Go | `go get github.com/ghaffari273/farazsms-go` |
| .NET / C# | `dotnet add package FarazSMS` |
| Python / Django | `pip install django-farazsms` |
| Flutter / Dart | `dart pub add farazsms` |
| NestJS | `npm i nestjs-farazsms` |
| MCP Server | `npx @farazsms/mcp-server` |

## تاپیک‌ها

| نیاز | تاپیک |
| --- | --- |
| ارسال ساده به شماره یا دفترچه | `send-sms` |
| ارسال با پترن و OTP | `otp-and-pattern` |
| موجودی، خطوط، گزارش و صندوق ورودی | `reports-and-inbound` |
| خطاها و نکات عملیاتی | `errors` |

## منابع رسمی

- <https://docs.farazsms.com>
- <https://farazsms.com>
- <https://farazsms.com/webservice/>
- OpenAPI: <https://docs.farazsms.com/openapi.json>
