---
title: معرفی درگاه زرین‌پال (Overview)
topic: overview
keywords:
  - زرین‌پال
  - zarinpal
  - درگاه پرداخت
  - payment gateway
  - ریال
  - تومان
---

# معرفی درگاه پرداخت زرین‌پال

زرین‌پال یک درگاه پرداخت اینترنتی ایرانی است. این مستندات خلاصهٔ وب‌سرویس نسخهٔ ۴ درگاه است.

## آدرس‌های پایه

| محیط | آدرس |
| --- | --- |
| عملیاتی (production) | `https://payment.zarinpal.com` |
| تست (sandbox) | `https://sandbox.zarinpal.com` |

همهٔ پاسخ‌های زرین‌پال JSON هستند.

## احراز هویت

هر درخواست با `merchant_id` شناسایی می‌شود؛ کد ۳۶ کاراکتری اختصاصی پذیرنده که از پنل زرین‌پال گرفته می‌شود.

## جریان پرداخت

1. **درخواست پرداخت:** `POST /pg/v4/payment/request.json` و دریافت `authority`.
2. **هدایت کاربر:** `https://payment.zarinpal.com/pg/StartPay/{authority}`.
3. **بازگشت:** زرین‌پال کاربر را به `callback_url` برمی‌گرداند؛ کوئری‌استرینگ شامل `Authority` و `Status` است (`OK` یا `NOK`).
4. **تأیید:** فقط اگر `Status=OK` بود، `POST /pg/v4/payment/verify.json` را صدا بزن.

## واحد پول

- در درخواست پرداخت، پارامتر اختیاری `currency` واحد را مشخص می‌کند: `IRR` (ریال) یا `IRT` (تومان).
- در متد `verify`، مقدار `amount` به **ریال** ارسال می‌شود و باید با مبلغ درخواست یکی باشد (خطای `-50`).

## نکات مهم

- `verify` را فقط یک‌بار برای هر تراکنش انجام بده؛ بار دوم کد `101` برمی‌گردد که یعنی قبلاً تأیید شده است.
- `Status=NOK` یعنی پرداخت ناموفق یا لغو شده؛ در این حالت `verify` نزن.
- `authority`های sandbox با حرف `S` شروع می‌شوند.

## منابع رسمی

- <https://www.zarinpal.com/docs/paymentGateway/connectToGateway>
- <https://www.zarinpal.com/docs/paymentGateway/sandBox>
- <https://www.zarinpal.com/docs/paymentGateway/errorList>
