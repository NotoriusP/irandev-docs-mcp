---
title: CDN و DNS (ArvanCloud CDN 4.0)
topic: cdn-and-dns
keywords:
  - cdn
  - dns
  - دامنه
  - کش
  - cache purge
  - dns-records
---

# CDN و DNS

آدرس پایه: `https://napi.arvancloud.ir/cdn/4.0`

هدر لازم: `Authorization: apikey <MU-KEY>`

## دامنه‌ها

| متد | مسیر | کار |
| --- | --- | --- |
| GET | `/domains` | لیست دامنه‌ها (پارامتر `search` اختیاری) |
| POST | `/domains/dns-service` | ثبت دامنهٔ جدید |

نمونهٔ رسمی ثبت دامنه:

```bash
curl --location --request POST 'https://napi.arvancloud.ir/cdn/4.0/domains/dns-service' \
  --header 'Content-Type: application/json' \
  --header 'Accept: application/json' \
  --header 'Authorization: apikey YOUR_MACHINE_USER_KEY' \
  --data-raw '{
    "domain": "www.example.com",
    "domain_type": "full"
  }'
```

## رکوردهای DNS

| متد | مسیر | کار |
| --- | --- | --- |
| GET | `/domains/{domain}/dns-records` | لیست رکوردها (`search`، `type`، صفحه‌بندی) |
| POST | `/domains/{domain}/dns-records` | ساخت رکورد |
| GET | `/domains/{domain}/dns-records/{id}` | جزئیات رکورد |
| PUT | `/domains/{domain}/dns-records/{id}` | ویرایش رکورد |

```bash
curl --location --request GET 'https://napi.arvancloud.ir/cdn/4.0/domains/example.com/dns-records' \
  --header 'Accept: application/json' \
  --header 'Authorization: apikey YOUR_MACHINE_USER_KEY'
```

پاسخ‌های مستندشده: `200` موفق، `201` ساخته شد، `401` احراز هویت، `404` پیدا نشد، `422` ورودی نامعتبر.

## پاک‌کردن کش (Purge)

```http
POST /domains/{domain}/caching/purge
```

بدنه با `CachingPurge` مشخص می‌شود: پاک‌سازی با URL، با tag یا کل سایت. پاک‌سازی با tag فقط برای پلن Professional به بالا است. پاسخ موفق `201` است («در صف پاک‌سازی قرار گرفت»).

## نکته‌ها

- نام دامنه در مسیر بدون پروتکل بیاید: `example.com`.
- برای عملیات روی دامنه، دسترسی ماشین‌یوزر به همان محصول CDN لازم است.
- کدهای خطای مشترک در `errors.md` آمده است.
