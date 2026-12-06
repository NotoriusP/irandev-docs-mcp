---
title: معرفی و احراز هویت آروان‌کلود (Overview)
topic: overview
keywords:
  - آروان‌کلود
  - arvancloud
  - machine user
  - api key
  - احراز هویت
  - napi
---

# معرفی و احراز هویت آروان‌کلود

آروان‌کلود زیرساخت ابری ایرانی است و API محصولاتش روی یک درگاه مشترک ارائه می‌شود.

## آدرس پایه

```text
https://napi.arvancloud.ir
```

هر محصول مسیر خودش را دارد؛ مثلاً CDN و DNS:

```text
https://napi.arvancloud.ir/cdn/4.0
```

## ساخت کلید دسترسی (Machine User)

1. در پنل آروان به **تنظیمات → IAM → فهرست ماشین‌یوزرها** برو.
2. «ساخت ماشین‌یوزر» را بزن؛ نام باید فقط حروف کوچک انگلیسی، عدد و `-` باشد (۵ تا ۱۰۰ کاراکتر).
3. کلید یک بار نمایش داده می‌شود، به شکل `apikey XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX`.

کلید کامل (با پیشوند `apikey`) را در هدر `Authorization` بفرست:

```bash
curl --location --request GET 'https://napi.arvancloud.ir/cdn/4.0/domains' \
  --header 'Accept: application/json' \
  --header 'Authorization: apikey YOUR_MACHINE_USER_KEY'
```

> در نمونه‌های رسمی به‌جای کلید، `MU-KEY` نوشته شده است. کلید را در جای امن نگه دار؛ آروان آن را هش‌شده ذخیره می‌کند و دوباره نشان نمی‌دهد.

## دسترسی‌ها

برای هر ماشین‌یوزر می‌توانی قوانین دسترسی (IAM) تعریف کنی. اگر کلید معتبر نباشد پاسخ این است:

```json
{ "message": "Unauthenticated." }
```

## نکته‌ها

- APIهای CDN علاوه بر کلید، توکن پنل (`UserToken`, Bearer JWT) را هم می‌پذیرند؛ برای اتوماسیون از کلید ماشین‌یوزر استفاده کن.
- فضای ابری (Object Storage) کلید جداگانه‌ای دارد (Access Key / Secret Key) و با کلید ماشین‌یوزر کار نمی‌کند؛ جزئیات در `object-storage.md`.

## منابع رسمی

- <https://docs.arvancloud.ir/fa/developer-tools/api/api-usage>
- <https://docs.arvancloud.ir/fa/developer-tools/api/api-key/>
