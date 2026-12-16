---
title: آدرس‌یابی معکوس (Reverse Geocoding)
topic: reverse-geocoding
keywords:
  - reverse
  - fast-reverse
  - آدرس یابی
  - مختصات به آدرس
  - postal_code
  - plaque
---

# آدرس‌یابی (Reverse Geocoding)

مختصات جغرافیایی می‌گیری، آدرس متنی می‌قاپی. دو حالت دارد:

| حالت | endpoint | زمان پاسخ تقریبی |
| --- | --- | --- |
| آدرس‌یابی کامل | `/reverse/` | ~۷۰ms |
| آدرس‌یابی سریع | `/fast-reverse/` | ~۲۰ms |

تفاوتشان در جزئیات است: در حالت کامل اگر مختصات روی یک مکان ثبت‌شده در نقشه (POI) باشد، نام آن مکان هم برمی‌گردد؛ حالت سریع تنها آدرس را می‌دهد.

## درخواست

```http
GET https://api.map.ir/v1/reverse/?lat=35.7000&lon=51.4000
x-api-key: YOUR_API_KEY
```

| پارامتر | الزام | نوع | توضیح |
| --- | --- | --- | --- |
| `x-api-key` | بله | header | کلید دسترسی |
| `lat` | بله | number | عرض جغرافیایی |
| `lon` | بله | number | طول جغرافیایی |

## فیلدهای پاسخ

| فیلد | توضیح |
| --- | --- |
| `address` | آدرس کامل: کشور/استان/شهر/منطقه/محله/خیابان اصلی/معابر واسط/معبر نهایی/نام مکان |
| `postal_address` | آدرس پستی سه‌بخشی: شهر/خیابان اصلی/معبر نهایی |
| `address_compact` | نسخهٔ خلاصه: شهر/محله/خیابان اصلی/معبر نهایی |
| `last` | نام معبر نهایی یا مکان |
| `name` | نام مختصات |
| `poi` | نام مکان ثبت‌شده روی نقشه |
| `country` | کشور |
| `province` | استان |
| `county` | شهرستان |
| `rural_district` | دهستان |
| `city` | شهر |
| `village` | روستا |
| `region` | منطقهٔ شهرداری |
| `neighborhood` | محله |
| `primary` | خیابان اصلی منتهی به مختصات |
| `plaque` | پلاک ثبتی (عددی) |
| `postal_code` | کد پستی |
| `geom` | آبجکت GeoJSON با `type` و `coordinates` |

## نکات

- `address`، `postal_address` و `address_compact` هر سه پیش‌فرض در پاسخ هستند؛ اگر ساختار دلخواه می‌خواهی، از فیلدهای جزئی خودت آدرس را بساز.
- `geom.type` همیشه `point` است.
- برای نمایش سریع در UI از `address_compact` شروع کن، نه `address`.

## منابع رسمی

- <https://help.map.ir/reverse_api/>
