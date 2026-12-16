---
title: جست‌وجو (Search)
topic: search
keywords:
  - search
  - search/v2
  - autocomplete
  - select$
  - filter$
  - geocoding
---

# جست‌وجو

سرویس جست‌وجوی مپ جایگزین عملی geocoding است: متن آدرس یا نام مکان می‌دهی، مختصات و جزئیات آدرس می‌گیری. در ایران ساختار استانداردی برای آدرس وجود ندارد، به همین دلیل جست‌وجو روی داده‌های واقعی نقشه انجام می‌شود.

## اندپوینت‌ها

| حالت | endpoint | توضیح |
| --- | --- | --- |
| جست‌وجو | `/search/v2` | تطابق دقیق‌تر با متن ورودی |
| جست‌وجوی زنده | `/search/v2/autocomplete` | پیشنهاد نزدیک‌ترین نتایج به‌صورت تدریجی |

الگوریتم هر دو حالت اشتباه تایپی و کاراکترهای ناخواسته را هم تا حدی تحمل می‌کند.

## درخواست (POST)

```http
POST https://api.map.ir/v1/search/v2
x-api-key: YOUR_API_KEY
Content-Type: application/json
```

```json
{
  "text": "خیابان بهشتی تهران",
  "select$": "roads,poi",
  "filter$": "province eq تهران"
}
```

| پارامتر | الزام | نوع | توضیح |
| --- | --- | --- | --- |
| `text` | بله | string | متن آدرس یا نام مکان |
| `select$` | خیر | string | نوع موجودیت‌های مورد جست‌وجو |
| `filter$` | خیر | string | محدودکردن جغرافیایی جست‌وجو |
| `lat` | خیر | float | عرض جغرافیایی (برای `nearby` یا `distance`) |
| `lon` | خیر | float | طول جغرافیایی (برای `nearby` یا `distance`) |
| `polygon` | خیر | geojson | محدودهٔ دلخواه (برای فیلتر `polygon`) |

## مقدارهای `select$`

`poi`، `city`، `roads`، `neighborhood`، `county`، `district`، `landuse`، `natural`، `province`، `woodwater`، `nearby`.

چند مقدار را با کاما ترکیب کن: `select$: "roads,poi"`.

`nearby` تأثیر نزدیکی به مختصات فعلی را فعال می‌کند و بدون `lat`/`lon` معنا ندارد.

## مقدارهای `filter$`

`province`، `city`، `county`، `region`، `neighborhood`، `distance`، `polygon`.

نمونه‌ها:

```text
filter$: province eq تهران
filter$: region eq 7
filter$: neighborhood eq اختیاریه
filter$: distance 10km
```

## فیلدهای پاسخ

| فیلد | توضیح |
| --- | --- |
| `address` | آدرس کامل |
| `Title` | عنوان نتیجه: نام معبر یا نام مکان |
| `Province` | استان |
| `county` | شهرستان |
| `district` | بخش |
| `city` | شهر |
| `region` | منطقهٔ شهرداری |
| `neighborhood` | محله |
| `type` | `polygon`، `line` یا `point` |
| `Fclass` | کلاس موجودیت |
| `geom` | مختصات به فرمت GeoJSON |

## نکات

- در `geom.coordinates` اول **longitude** و بعد **latitude** می‌آید.
- اگر در متن «پلاک ۵» یا «پ ۵» باشد، نتایج پلاک‌دار هم برمی‌گردند.
- برای autocomplete در UI، درخواست‌ها را با تاخیر کوتاه (debounce) بفرست و نتیجهٔ آخر را نمایش بده.
- `filter$` و `select$` را با نام دقیق فیلد بنویس؛ همان `$` بخشی از نام است.

## منابع رسمی

- <https://help.map.ir/documentation/searchv2-docs/>
