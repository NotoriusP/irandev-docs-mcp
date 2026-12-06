---
title: مسیریابی (Routing)
topic: routing
keywords:
  - routing
  - direction
  - distance matrix
  - مسیریابی
  - ماتریس فاصله
---

# مسیریابی

## مسیریابی با ترافیک (Direction)

```http
GET https://api.neshan.org/v4/direction
```

| پارامتر | الزام | توضیح |
| --- | --- | --- |
| `type` | بله | `car` یا `motorcycle` |
| `origin` | بله | `latitude,longitude` |
| `destination` | بله | `latitude,longitude` |
| `waypoints` | خیر | نقاط میانی `latitude,longitude` با جداکنندهٔ `|` |
| `avoidTrafficZone` | خیر | `true` برای پرهیز از طرح ترافیک (پیش‌فرض `false`) |
| `avoidOddEvenZone` | خیر | `true` برای پرهیز از طرح زوج و فرد |
| `alternative` | خیر | `true` برای مسیرهای جایگزین |
| `bearing` | خیر | زاویهٔ ۰ تا ۳۶۰ نسبت به شمال |

```bash
curl --location 'https://api.neshan.org/v4/direction?type=car&origin=35.7208%2C51.4322&destination=35.6703%2C51.2984' \
--header 'Api-Key: <YOUR_API_KEY>'
```

پاسخ: `routes[]` با `overview_polyline`، `legs[]` (`summary`، `distance`، `duration`، `steps[]`). در `steps` فیلدهای `name`، `instruction`، `type`، `modifier`، `distance`، `duration`، `polyline` و `start_location` (`[longitude, latitude]`) می‌آیند.

### ساختار `distance` و `duration`

در `legs[]` و هم در `steps[]`، فیلدهای `distance` و `duration` عدد خام نیستند؛ هر کدام یک آبجکت با دو فیلد هستند:

```json
{
  "distance": { "value": 12345, "text": "۱۲٫۳ کیلومتر" },
  "duration": { "value": 1080, "text": "۱۸ دقیقه" }
}
```

- `value`: مقدار عددی خام
- `text`: متن آمادهٔ نمایش (بومی‌شده)

پس در کد کلاینت به جای `leg.distance` از `leg.distance.value` استفاده کن و `text` را فقط برای نمایش بده.

## ماتریس فاصله (Distance Matrix)

```http
GET https://api.neshan.org/v1/distance-matrix
GET https://api.neshan.org/v1/distance-matrix/no-traffic
```

| پارامتر | الزام | توضیح |
| --- | --- | --- |
| `origins` | بله | مختصات مبدأها با `|` |
| `destinations` | بله | مختصات مقصدها با `|` |
| `type` | خیر | `car` (پیش‌فرض) یا `motorcycle` |

```bash
curl --location 'https://api.neshan.org/v1/distance-matrix?type=car&origins=36.3187%2C59.5447&destinations=36.3389%2C59.4740' \
--header 'Api-Key: <YOUR_API_KEY>'
```

پاسخ: `status` (`Ok`)، `rows[]`، `origin_addresses`، `destination_addresses`. هر `element` می‌تواند `Ok`، `NoRoute` یا `UnknownError` باشد؛ `distance` به متر و `duration` به ثانیه است.

## نکته‌ها

- مختصات همیشه `lat,lng` هستند؛ در پاسخ `start_location` به شکل `[lng, lat]` است.
- کاراکتر `|` باید URL-encode شود (`%7C`).
- اگر طرح ترافیک/زوج‌فرد در شهری غیر از تهران اعمال شود و مقصد داخل آن باشد، ممکن است `NoRouteFound` برگردد.
