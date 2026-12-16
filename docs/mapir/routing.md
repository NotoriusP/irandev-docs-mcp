---
title: مسیریابی (Routing)
topic: routing
keywords:
  - route
  - مسیریابی
  - driving
  - tarh
  - zojofard
  - bicycle
  - foot
  - polyline
---

# مسیریابی

با دادن مختصات دو یا چند نقطه، مسیر بهینه، مسیر جایگزین، فاصله، زمان رسیدن و جزئیات معابر را می‌گیری.

## اندپوینت‌ها

| حالت | endpoint |
| --- | --- |
| خودرو بدون طرح ترافیک | `/route/v1/driving/{coordinates}` |
| خودرو با طرح ترافیک | `/tarh/v1/driving/{coordinates}` |
| خودرو با طرح زوج و فرد | `/zojofard/v1/driving/{coordinates}` |
| دوچرخه | `/bicycle/v1/driving/{coordinates}` |
| پیاده | `/foot/v1/driving/{coordinates}` |

طرح ترافیک برای تهران، مشهد، تبریز، کرج، اصفهان، رشت و قم معنا دارد؛ طرح زوج و فرد فعلاً فقط تهران.

## ساختار `coordinates`

نقاط به ترتیب و با `;` از هم جدا می‌شوند، و هر نقطه `lon,lat` است:

```text
origin_lon,origin_lat;dest1_lon,dest1_lat;dest2_lon,dest2_lat
```

مثال:

```http
GET https://api.map.ir/v1/route/v1/driving/51.4322,35.7208;51.2984,35.6703?steps=true&alternatives=false&geometries=geojson
x-api-key: YOUR_API_KEY
```

پارامتر `coordinates` را می‌توان به‌جای فهرست نقطه‌ها، یک polyline هم داد.

## پارامترهای query

| پارامتر | الزام | مقدار | توضیح |
| --- | --- | --- | --- |
| `alternatives` | خیر | `true`/`false` | ارائهٔ مسیر جایگزین |
| `steps` | خیر | `true`/`false` | جزئیات معابر به‌صورت geohash |
| `overview` | خیر | `full`/`simplified`/`false` | سطح جزئیات هندسهٔ مسیر |
| `geometries` | خیر | `polyline`/`polyline6`/`geojson` | فرمت خروجی هندسه |

## محدودیت‌های ETA

زمان رسیدن (ETA) در تهران، مشهد، تبریز، کرج، اصفهان، شیراز، رشت و قم بر اساس ترافیک واقعی محاسبه می‌شود. در بقیهٔ شهرها بر اساس حداکثر سرعت مجاز معابر تخمین زده می‌شود.

## نکات

- ترتیب مختصات `lon,lat` است. جابه‌جا کردنشان نتیجهٔ غلط می‌دهد و مسیر در جای اشتباه نقشه می‌افتد.
- مسیر پیاده و دوچرخه از بزرگراه رد نمی‌شوند؛ برای ETA خودرو از همین سرویس استفاده نکن.
- اگر `steps=false` بماند، پاسخ کوچک‌تر و سریع‌تر است؛ فقط `overview` را بردار.
- برای نمایش روی نقشهٔ وب، `geometries=geojson` ساده‌ترین انتخاب است.

## منابع رسمی

- <https://help.map.ir/route-api/>
