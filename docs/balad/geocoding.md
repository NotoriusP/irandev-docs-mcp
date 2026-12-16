---
title: تبدیل آدرس به نقطه (Geocoding)
topic: geocoding
keywords:
  - geocoding
  - تبدیل آدرس به مختصات
  - text
  - camera
  - subtext1
  - center_point
---

# تبدیل آدرس به نقطه

```http
GET https://search.services.balad.ir/v5/geocoding/?text=تهران میدان آزادی
Authorization: Bearer <BALAD_API_KEY>
```

## پارامترها

| پارامتر | الزام | نوع | توضیح |
| --- | --- | --- | --- |
| `text` | بله | string | متن آدرس یا مکان |
| `location` | خیر | string | موقعیت کاربر `lon,lat` |
| `camera` | خیر | string | مرکز نمای نقشه `lon,lat` |
| `sw` | خیر | string | گوشهٔ جنوب‌غربی کادر `lon,lat` |
| `ne` | خیر | string | گوشهٔ شمال‌شرقی کادر `lon,lat` |
| `zoom` | خیر | number | بزرگ‌نمایی نقشه |

پارامترهای مکانی برای **رفع ابهام** هستند، نه فیلتر قطعی. مثلاً «خیابان آزادی» در چند شهر وجود دارد؛ `camera` انتخاب درست را آسان می‌کند.

اگر نام شهر در خود متن باشد (مثل «تهران، خیابان آزادی»)، همان شهر بر موقعیت ارسالی اولویت می‌گیرد.

## نمونهٔ کامل

```http
GET https://search.services.balad.ir/v5/geocoding/
  ?text=خیابان آزادی
  &location=51.3890,35.6892
  &camera=51.40,35.725
  &sw=51.30,35.65
  &ne=51.50,35.80
  &zoom=14.5
Authorization: Bearer <BALAD_API_KEY>
```

## پاسخ

```json
{
  "results": [
    {
      "id": "poi:azadi-square",
      "type": "poi",
      "maintext": "میدان آزادی",
      "subtext1": "تهران",
      "center_point": { "lat": 35.6997, "lng": 51.3379 }
    }
  ]
}
```

| فیلد | توضیح |
| --- | --- |
| `maintext` | عنوان اصلی نتیجه |
| `subtext1` | متن مکمل یا آدرس کوتاه |
| `center_point` | مختصات نقطهٔ پیشنهادی |
| `geometry` | هندسهٔ مرتبط در صورت وجود |
| `type` | `poi`، `other-poi`، `road`، `road_intersection`، `roundabout`، `neighborhood`، `city`، `county`، `province`، `village` |
| `id` | شناسهٔ نتیجه |

## نکات

- اگر فرم آدرس نقشه ندارد، نام شهر را در `text` بیاور؛ لازم نیست `sw`، `ne` و `zoom` جعلی بسازی.
- نبود زمینهٔ مکانی یعنی جست‌وجوی بی‌طرف در کل کشور **نیست**؛ اگر شهر از متن تشخیص داده نشود و مرکزی انتخاب نشود، سرویس از نقطهٔ پیش‌فرضی در تهران استفاده می‌کند.
- `center_point` همیشه `lat` و `lng` دارد؛ برعکس پارامترهای ورودی که `lon,lat` بودند.

## منابع رسمی

- <https://services.balad.ir/dashboard/docs/geocoding>
