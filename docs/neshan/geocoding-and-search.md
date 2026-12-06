---
title: ژئوکدینگ و جستجو (Geocoding & Search)
topic: geocoding-and-search
keywords:
  - geocoding
  - reverse geocoding
  - ژئوکدینگ
  - جستجو
  - search
  - آدرس
---

# ژئوکدینگ و جستجو

## تبدیل آدرس به مختصات (Geocoding)

```http
GET https://api.neshan.org/geocoding/v1
GET https://api.neshan.org/geocoding/v1/plus
```

- `plus` علاوه بر آدرس تا آخرین معبر اصلی، پلاک ساختمان (تهران، مشهد، کرج، اصفهان، اهواز) و POIها را هم در نظر می‌گیرد.
- ورودی در پارامتر query به نام `json` و به صورت JSON و URL-encode شده ارسال می‌شود:

| پارامتر | الزام | توضیح |
| --- | --- | --- |
| `address` | بله | آدرس متنی |
| `province` | خیر | استان |
| `city` | خیر | شهر |
| `extent` | خیر | محدوده: `southWest` و `northEast` با `latitude`/`longitude` |
| `location` | خیر | مرکز جستجو: `latitude` و `longitude` |

پاسخ یک آرایهٔ `items` است؛ هر آیتم `location`، `province`، `city`، `neighbourhood` و `unMatchedTerm` دارد.

## تبدیل مختصات به آدرس (Reverse Geocoding)

```http
GET https://api.neshan.org/v5/reverse?lat={lat}&lng={lng}
```

پاسخ فیلدهایی مثل `formatted_address`، `route_name`، `neighbourhood`، `city`، `state`، `municipality_zone`، `in_traffic_zone` و `in_odd_even_zone` دارد.

## جستجوی مکان (Search)

```http
GET https://api.neshan.org/v3/search?q={urlencoded-json}
```

`q` یک JSON است با `term` (عبارت جستجو) و `center` (`latitude`/`longitude`). حداکثر ۳۰ نتیجه برمی‌گردد و نتایج بر اساس فاصله مرتب می‌شوند. این سرویس باید از پشتیبانی فعال شود.

پاسخ: `count` و آرایهٔ `items` با `title`، `address`، `category`، `type`، `region`، `neighbourhood`، `location` (`x`=طول، `y`=عرض) و `poiHash`.

## نکته‌ها

- برای آدرس‌های ناقص، فیلترهای `province`، `city`، `extent` و `location` دقت را بالا می‌برند.
- `unMatchedTerm` بخشی از آدرس است که تطبیق داده نشده؛ آن را به کاربر نشان بده.
