---
title: ماتریس فاصله (Distance Matrix)
topic: distance-matrix
keywords:
  - distance matrix
  - ماتریس فاصله
  - origins
  - destinations
  - distancematrix
  - sorted
---

# ماتریس فاصله

فاصله و زمان را بین n مبدأ و m مقصد، بر اساس مسیر واقعی زمینی، یک‌جا می‌گیری.

```http
GET https://api.map.ir/v1/distancematrix/?origins=...&destinations=...
x-api-key: YOUR_API_KEY
```

## پارامترها

| پارامتر | الزام | توضیح |
| --- | --- | --- |
| `x-api-key` | بله (header) | کلید دسترسی |
| `origins` | بله | مبدأ یا مبدأها به شکل `id,lat,lon` |
| `destinations` | بله | مقصد یا مقصدها به شکل `id,lat,lon` |
| `sorted` | خیر | `true` برای مرتب‌سازی خروجی از کم به زیاد |
| `filter$` | خیر | `distance` یا `duration` برای محدودکردن خروجی |

## خروجی

| فیلد | توضیح |
| --- | --- |
| `distance` | آبجکتی از فاصله‌ها با شناسهٔ مبدأ و مقصد، به **متر** |
| `duration` | آبجکتی از زمان‌ها با شناسهٔ مبدأ و مقصد، به **ثانیه** |
| `origins` | خلاصهٔ آدرس مبدأها همراه شناسه |
| `destinations` | خلاصهٔ آدرس مقصدها همراه شناسه |

## نکات

- برخلاف مسیریابی، اینجا مختصات در **query** می‌آید نه path.
- `sorted=true` برای انتخاب نزدیک‌ترین شعبه یا انبار خیلی کارآمد است.
- اگر فقط یکی از فاصله یا زمان را می‌خواهی، `filter$` را ست کن تا پاسخ کوچک‌تر شود.
- شناسه‌ها (`id`) را خودت انتخاب می‌کنی؛ همان‌ها در خروجی برمی‌گردند و به همین دلیل نگاشت نتیجه به رکوردهای دیتابیس ساده است.

## منابع رسمی

- <https://help.map.ir/doc/apis/distance_matrix/>
