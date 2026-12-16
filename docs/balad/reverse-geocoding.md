---
title: تبدیل نقطه به آدرس (Reverse Geocoding)
topic: reverse-geocoding
keywords:
  - reverse geocoding
  - تبدیل نقطه به آدرس
  - formatted_address
  - components
  - features
  - result_type
---

# تبدیل نقطه به آدرس

## آدرس کامل یک نقطه

```http
GET https://reverse-geocoding.services.balad.ir/v1/?location=51.3890,35.6892
Authorization: Bearer <BALAD_API_KEY>
```

| پارامتر | الزام | توضیح |
| --- | --- | --- |
| `location` | بله | مختصات به شکل `longitude,latitude` |

پاسخ:

```json
{
  "formatted_address": "تهران، خیابان انقلاب اسلامی، حوالی میدان فردوسی",
  "components": [
    { "name": "تهران", "type": "city" },
    { "name": "انقلاب اسلامی", "type": "road" }
  ]
}
```

| فیلد | توضیح |
| --- | --- |
| `formatted_address` | آدرس خوانا و آمادهٔ نمایش |
| `components[].name` | نام جزء آدرس |
| `components[].type` | نوع جزء: `city`، `neighborhood`، `road` و مانند آن |

## نزدیک‌ترین مکان از یک نوع

```http
GET https://reverse-geocoding.services.balad.ir/v1/features?location=51.3890,35.6892&result_type=neighborhood
Authorization: Bearer <BALAD_API_KEY>
```

| پارامتر | الزام | توضیح |
| --- | --- | --- |
| `location` | بله | مختصات `longitude,latitude` |
| `result_type` | بله | `city`، `county`، `neighborhood`، `road`، `road_intersection`، `roundabout` |

پاسخ:

```json
{
  "name": "فردوسی",
  "type": "neighborhood",
  "geometry": { "type": "Polygon", "coordinates": [] }
}
```

| فیلد | توضیح |
| --- | --- |
| `name` | نام مکان یافت‌شده |
| `type` | نوع مکان |
| `geometry` | شکل هندسی مکان به فرمت GeoJSON |

## نکات

- ترتیب مختصات در ورودی `lon,lat` است.
- برای پر کردن فرم آدرس بعد از انتخاب نقطه، `formatted_address` را نشان بده و `components` را در فیلدهای شهر/محله/خیابان بریز.
- این سرویس فقط با کلید خصوصی از سرور کار می‌کند.

## منابع رسمی

- <https://services.balad.ir/dashboard/docs/reverse-geocoding>
