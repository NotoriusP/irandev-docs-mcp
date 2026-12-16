---
title: دادهٔ عمومی بازار (Market Data)
topic: market-data
keywords:
  - orderbook
  - buys_sells
  - trades
  - pair_id
  - اردربوک
  - لیست معاملات
---

# دادهٔ عمومی بازار

این اندپوینت‌ها احراز هویت نمی‌خواهند و محدودیت فراخوانی ندارند.

## لیست بازارها (برای پیدا کردن `pair_id`)

```http
GET https://publicapi.ramzinex.com/exchange/api/v1.0/exchange/pairs
```

```json
{
  "status": 0,
  "data": [
    {
      "pair_id": 2,
      "url_name": "bitcoin-btc",
      "name": { "en": "bitcoin/rial", "fa": "بیت‌کوین" },
      "base_currency_symbol": { "en": "btc" },
      "quote_currency_symbol": { "en": "irr" },
      "buy": 130157088733,
      "sell": 130764339451,
      "price_precision": 0,
      "base_precision": 5,
      "amount_step": 0,
      "is_delist": 0,
      "is_temporarily_suspended": 0,
      "financial": {
        "last24h": {
          "close": 130000010000,
          "open": 131546566667,
          "highest": 133889654076,
          "lowest": 127473031904,
          "change_percent": -1.18,
          "base_volume": 3.773241,
          "quote_volume": 488794502512
        }
      }
    }
  ]
}
```

| فیلد | توضیح |
| --- | --- |
| `pair_id` | شناسهٔ عددی بازار؛ همان چیزی که در مسیر اردربوک لازم داری |
| `url_name` | نام خوانا برای آدرس وب |
| `name.en` / `name.fa` | نام جفت‌ارز به انگلیسی و فارسی |
| `quote_currency_symbol.en` | ارز مظنه: `irr` یا `usdt` |
| `buy` / `sell` | بهترین قیمت خرید و فروش فعلی |
| `price_precision` / `base_precision` | تعداد اعشار مجاز قیمت و حجم |
| `amount_step` | گام مجاز تغییر حجم |
| `is_delist` | حذف‌شده از فهرست |
| `is_temporarily_suspended` | توقف موقت معامله |
| `financial.last24h` | آمار ۲۴ ساعت: `close`، `open`، `highest`، `lowest`، `change_percent` و حجم‌ها |

اگر `buy` یا `sell` مقدار `"-"` داشت یا `financial` برابر `null` بود، آن بازار فعال نیست.

> این پاسخ بزرگ است (چند صد کیلوبایت)؛ یک بار بگیر و کش کن، هر بار دنبال `pair_id` نگرد.

## اردربوک (لیست سفارش‌ها)

```http
GET https://publicapi.ramzinex.com/exchange/api/v1.0/exchange/orderbooks/{pair_id}/buys_sells
Content-Type: application/json
```

| پارامتر | مکان | نوع | توضیح |
| --- | --- | --- | --- |
| `pair_id` | path | int | شناسهٔ عددی بازار |

```bash
curl --location 'https://publicapi.ramzinex.com/exchange/api/v1.0/exchange/orderbooks/2/buys_sells' \
--header 'Content-Type: application/json'
```

پاسخ:

```json
{
  "status": 0,
  "data": {
    "buys": [[9320000000, 0.00369, 34390800, false, null, 1, 315682508]],
    "sells": [[9700000000, 0.0103, 100007000, false, null, 3, 315543062]]
  }
}
```

هر ردیف یک آرایهٔ موقعیتی است؛ ترتیب فیلدها در مستند رسمی تعریف شده و در نمونهٔ رسمی به این شکل است:

| اندیس | مقدار |
| --- | --- |
| `0` | قیمت |
| `1` | مقدار (حجم) |
| `2` | مجموع ارزش |
| `3` | وضعیت ویژه (در نمونه همیشه `false`) |
| `4` | دادهٔ تکمیلی (در نمونه `null`) |
| `5` | تعداد سفارش‌های تجمیع‌شده |
| `6` | شناسهٔ سفارش |

> چون پاسخ آرایه‌ای موقعیتی است، به نام فیلد تکیه نکن؛ از اندیس استفاده کن.

## لیست معاملات

```http
GET https://publicapi.ramzinex.com/exchange/api/v1.0/exchange/orderbooks/{pair_id}/trades
```

پاسخ:

```json
{
  "status": 0,
  "data": [
    [9353000000, 0.0008, "2022-05-17 11:30:11", "buy", 1652787011, "fd99e7e5898b87473bfd3ce549107d45"]
  ]
}
```

| اندیس | مقدار |
| --- | --- |
| `0` | قیمت |
| `1` | مقدار |
| `2` | زمان خوانا |
| `3` | سمت معامله: `buy` یا `sell` |
| `4` | timestamp یونیکس |
| `5` | شناسهٔ یکتای معامله |

## نکات

- `pair_id` را از اندپوینت `pairs` بردار؛ خودِ معاملات عمومی از `pair_id` عددی استفاده می‌کنند، نه نماد متنی. مثال: BTC/IRR شناسهٔ `2` دارد.
- برای اپلیکیشن ایران، درخواست را از سرور داخل کشور بفرست تا با محدودیت IP برخورد نکنی.
- دادهٔ این اندپوینت‌ها snapshot است؛ برای جریان لحظه‌ای، وب‌سوکت رمزینکس را ببین.

## منابع رسمی

- <https://documenter.getpostman.com/view/15475713/UyxnD4dH>
