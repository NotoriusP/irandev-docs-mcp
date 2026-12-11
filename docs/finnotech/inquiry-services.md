---
title: استعلام و تبدیل بانکی فینوتک (شبا و حساب)
topic: inquiry-services
keywords:
  - فینوتک
  - استعلام شبا
  - iban inquiry
  - تبدیل حساب به شبا
  - oak:iban-inquiry:get
  - صاحبان حساب
  - وضعیت حساب
---

# استعلام و تبدیل بانکی

همهٔ سرویس‌های این تاپیک با Client Credential و توکن تاپیک `auth-and-token` صدا زده می‌شوند. الگوی مشترک: `GET` روی کلاینت تو، با `trackId` یکتا.

## استعلام شبا و صاحبان حساب

```http
GET https://api.finnotech.ir/dev/v2/oak/v2/clients/{clientId}/ibanInquiry
Authorization: Bearer ACCESS_TOKEN
```

- Scope لازم: `oak:iban-inquiry:get`
- ورودی اصلی: شماره شبا (بدون فاصله؛ `IR` جزئی شباست).
- خروجی: نام بانک، شماره حساب، وضعیت حساب و صاحبان حساب.
- کدهای وضعیت حساب در پاسخ: `01` بسته، `02` فعال، `03` مسدود با قابلیت واریز، `04` مسدود بدون قابلیت واریز، `05` راکد، `06` خطا، `07` خطای سامانه شبا، `08` فاقد حساب/متقاضی فاقد حساب.
- کاربرد: قبل از پایا/ساتنا یا ثبت حساب مشتری، شبا را بررسی کن و نام صاحب حساب را با مشتری تطبیق بده. حساب مشترک چند صاحب دارد؛ تطبیق نام را برای لیست بنویس و تفاوت‌های نگارشی (نیم‌فاصله، ي/ك عربی) را نرمال کن.

## تبدیل حساب به شبا

```http
GET https://api.finnotech.ir/dev/v2/facility/v2/clients/{clientId}/depositToIban
Authorization: Bearer ACCESS_TOKEN
```

- Scope لازم: `facility:cc-deposit-iban:get`
- ورودی: شماره حساب + کد بانک (کد بانک اجباری است).
- قالب شماره حساب: پیش‌فرض با جداکنندهٔ `/`؛ بانک رسالت با نقطه (`.`)؛ پاسارگاد با فرمت اصلی همان بانک.
- خروجی: شبای متناظر، نام بانک، وضعیت حساب (`01` تا `08` مثل بالا) و صاحبان حساب.
- اگر فقط شماره کارت داری، مسیر درست «تبدیل کارت به شبا» است، نه این سرویس.

## سرویس‌های هم‌خانواده

در کاتالوگ فینوتک دسته‌های دیگری هم هست (احراز هویت و KYC، چک صیادی، اعتبارسنجی و KYB، استعلام قبض، کد پستی، پیامک OTP). هر سرویس صفحهٔ `/services/` (کسب‌وکاری) و `/operations/` (فنی با endpoint و scope دقیق) دارد؛ قبل از پیاده‌سازی scope و grant type همان سرویس را از داک فنی‌اش بگیر.

## منابع رسمی

- <https://docs.finnotech.ir/operations/oak-iban-inquiry-get>
- <https://docs.finnotech.ir/operations/facility-deposit-to-iban-get>
- <https://docs.finnotech.ir/services/inquiry/iban-inquiry/>
- <https://finnotech.ir/allServices>
