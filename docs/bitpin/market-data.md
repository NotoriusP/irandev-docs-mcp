---
title: دادهٔ بازار بیت‌پین (Market Data)
topic: market-data
keywords:
  - markets
  - orderbook
  - asks
  - bids
  - matches
  - ماندگار
  - بازارها
---

# دادهٔ بازار

این اندپوینت‌ها احراز هویت نمی‌خواهند.

## لیست بازارها

```http
GET https://api.bitpin.ir/api/v1/mkt/markets/
```

```json
[
  {
    "symbol": "BTC_IRT",
    "name": "Bitcoin/Toman",
    "base": "BTC",
    "quote": "IRT",
    "tradable": true,
    "suspended": false,
    "price_precision": 0,
    "base_amount_precision": 8,
    "quote_amount_precision": 0
  }
]
```

| فیلد | توضیح |
| --- | --- |
| `symbol` | نماد بازار با فرمت `BASE_QUOTE` |
| `name` | نام نمایشی جفت‌ارز |
| `base` | ارز پایه |
| `quote` | ارز مظنه (تومان یا تتر) |
| `tradable` | قابل معامله بودن |
| `suspended` | تعلیق‌شدن بازار |
| `price_precision` | تعداد اعشار مجاز قیمت |
| `base_amount_precision` | تعداد اعشار مجاز حجم ارز پایه |
| `quote_amount_precision` | تعداد اعشار مجاز حجم ارز مظنه |

`price_precision` و `base_amount_precision` را قبل از ثبت سفارش رعایت کن؛ مثال بالا یعنی قیمت بدون اعشار و حجم تا ۸ رقم اعشار مجاز است.

## اردربوک

```http
GET https://api.bitpin.ir/api/v1/mth/orderbook/BTC_IRT/
```

```json
{
  "asks": [["13038034508", "0.00010535"], ["13050572165", "0.00009254"]],
  "bids": [["13036173477", "0.00016745"], ["13033453864", "0.00023017"]]
}
```

| کلید | توضیح |
| --- | --- |
| `asks` | سفارش‌های فروش، صعودی بر اساس قیمت |
| `bids` | سفارش‌های خرید، نزولی بر اساس قیمت |

هر ردیف یک جفت `[قیمت, حجم]` است و هر دو مقدار رشته‌اند. قیمت به **ریال** است.

> این اندپوینت تمام سفارش‌های اردربوک را برمی‌گرداند؛ برای ساخت چارت عمق، خودت باید سطح‌ها را تجمیع کنی.

## معاملات اخیر

```http
GET https://api.bitpin.ir/api/v1/mth/matches/BTC_IRT/
```

```json
[
  {
    "id": "3951656003_3951656794",
    "price": "13036173477",
    "base_amount": "0.00001597",
    "quote_amount": "208187",
    "side": "sell",
    "time": 1797457046.519
  }
]
```

| فیلد | توضیح |
| --- | --- |
| `id` | شناسهٔ معامله |
| `price` | قیمت واحد به ریال |
| `base_amount` | حجم به ارز پایه |
| `quote_amount` | ارزش معامله به ارز مظنه |
| `side` | سمتی که معامله را انجام داده: `buy` یا `sell` |
| `time` | زمان به timestamp یونیکس (با اعشار) |

## نکات

- نماد را با زیرخط بنویس: `BTC_IRT`، نه `BTCIRT`.
- `quote` می‌تواند `IRT` (تومان/ریال) یا `USDT` باشد؛ واحد قیمت به همان بستگی دارد.
- اگر `tradable: false` یا `suspended: true` دیدی، معامله روی آن بازار فعال نیست.
- اعداد را به‌صورت رشته پارس کن؛ تبدیل زودهنگام به `Number` دقت اعشار را از بین می‌برد.

## منابع رسمی

- <https://docs.bitpin.ir/v1/docs/Introduction/bitpin-api-documentation>
