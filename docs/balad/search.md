---
title: جست‌وجوی مکان و آدرس (Search)
topic: search
keywords:
  - search
  - جستجوی مکان
  - camera
  - location
  - result_types
  - limit
---

# جست‌وجوی مکان و آدرس

## جست‌وجوی عمومی

```http
GET https://search.services.balad.ir/v5/service/?text=کافه&camera=51.3890,35.6892&limit=5
Authorization: Bearer <BALAD_API_KEY>
```

| پارامتر | الزام | نوع | توضیح |
| --- | --- | --- | --- |
| `text` | بله | string | عبارت جست‌وجو: نام مکان، خیابان یا آدرس |
| `location` | خیر | string | موقعیت کاربر (GPS) به شکل `lon,lat` |
| `camera` | خیر | string | مرکز نمای نقشه به شکل `lon,lat`؛ منطقهٔ جست‌وجو را تعیین می‌کند |
| `sw` | خیر | string | گوشهٔ جنوب‌غربی کادر نقشه `lon,lat` |
| `ne` | خیر | string | گوشهٔ شمال‌شرقی کادر نقشه `lon,lat` |
| `zoom` | خیر | number | بزرگ‌نمایی نقشه؛ اعشار هم قبول است مثل `14.5` |
| `limit` | خیر | integer | حداکثر نتایج؛ پیش‌فرض ۱۰، معمولاً تا ۴۰ |

`location` موقعیت خود کاربر است و `camera` مرکز نقشه. اگر کاربر در تهران است ولی نقشه را به شیراز برده، این دو یکی نیستند. برای جست‌وجوی اطراف کاربر، `camera` را برابر `location` بگذار.

`sw`/`ne` زمینهٔ مکانی می‌دهند اما **فیلتر قطعی** داخل کادر نیستند.

## پاسخ

```json
{
  "results": [
    {
      "id": "poi:12345",
      "type": "poi",
      "maintext": "کافه مثال",
      "subtitle": "تهران، خیابان انقلاب",
      "center_point": { "lat": 35.7001, "lng": 51.3911 },
      "neighborhood_name": "فردوسی"
    }
  ]
}
```

| فیلد | توضیح |
| --- | --- |
| `id` | شناسهٔ داخلی نتیجه |
| `type` | `poi`، `road`، `roundabout`، `neighborhood`، `city`، `county`، `province`، `village` |
| `maintext` | عنوان اصلی برای نمایش |
| `subtitle` | توضیح کوتاه یا آدرس مکمل |
| `center_point` | مختصات مرکز نتیجه |
| `geometry` | هندسه در صورت وجود |
| `neighborhood_name` | نام محلهٔ مرتبط |

## جست‌وجو با نوع نتیجه

```http
GET https://search.services.balad.ir/v4/service/city/?text=تهران&location=51.3890,35.6892
```

| پارامتر | الزام | توضیح |
| --- | --- | --- |
| `result_types` | بله (path) | یک یا چند نوع جداشده با کاما: `city`، `county`، `neighborhood`، `road`، `road_intersection`، `roundabout`، `poi` |
| `text` | بله | عبارت جست‌وجو |
| `location` | یکی از دو | مختصات مرجع `lon,lat` |
| `location_city` | یکی از دو | نام شهر مرجع |

در این مسیر یا باید `location` بدهی یا `location_city`.

## نکات

- `zoom` شعاع جست‌وجو بر حسب کیلومتر نیست؛ فقط در انتخاب موقعیت مرجع اثر دارد.
- برای UI جست‌وجوی زنده، `limit` کوچک (۵ تا ۱۰) بفرست و درخواست‌ها را debounce کن.
- اگر نوع `poi` درخواست دادی ولی توکن POI در داده نبود، ممکن است `other-poi` برگردد.

## منابع رسمی

- <https://services.balad.ir/dashboard/docs/search>
