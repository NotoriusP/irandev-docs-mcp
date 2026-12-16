---
title: دادهٔ بازار (Market Data)
topic: market-data
keywords:
  - markets
  - hector/web/v1/markets
  - depth
  - candles
  - latestTrades
  - کندل
---

# دادهٔ بازار

## لیست بازارها

```http
GET https://api.wallex.com/hector/web/v1/markets
x-api-key: YOUR_API_KEY
```

```json
{
  "result": {
    "markets": [
      {
        "symbol": "BTCUSDT",
        "base_asset": "BTC",
        "quote_asset": "USDT",
        "fa_base_asset": "بیت‌کوین",
        "fa_quote_asset": "تتر",
        "price": "…",
        "change_24h": "…",
        "volume_24h": "…",
        "change_7D": "…",
        "quote_volume_24h": "…",
        "is_spot": true,
        "is_otc": true,
        "is_margin": true,
        "is_tmn_based": true,
        "is_usdt_based": true,
        "is_zero_fee": false,
        "amount_precision": "…",
        "price_precision": "…"
      }
    ]
  },
  "message": "The operation was successful",
  "success": true
}
```

`is_spot`، `is_otc` و `is_margin` نشان می‌دهند بازار در کدام نوع معامله فعال است. `price_precision` و `amount_precision` برای قالب‌بندی مبلغ و حجم لازماند.

## عمق بازار یک نماد

```http
GET https://api.wallex.com/v1/depth?symbol=BTCUSDT
x-api-key: YOUR_API_KEY
```

پاسخ `result` شامل آرایه‌های `bid` (سفارش‌های خرید) و `ask` (سفارش‌های فروش) است.

## عمق همهٔ بازارها

```http
GET https://api.wallex.com/depth/all
```

خروجی `result` یک آبجکت است که کلید هر بازار، آرایهٔ `ask` و `bid` با فیلدهای `price`، `quantity` و `sum` دارد.

## معاملات اخیر

```http
GET https://api.wallex.com/v1/trades?symbol=BTCUSDT
```

```json
{
  "result": {
    "latestTrades": [
      {
        "symbol": "BTCUSDT",
        "quantity": "…",
        "price": "…",
        "sum": "…",
        "isBuyOrder": true,
        "timestamp": "…"
      }
    ]
  },
  "message": "The operation was successful",
  "success": true
}
```

> فراخوانی مکرر این اندپوینت باعث rate-limit می‌شود. برای جریان لحظه‌ای از وب‌سوکت استفاده کن.

## کندل‌ها

```http
GET https://api.wallex.com/v1/udf/history?symbol=BTCUSDT&resolution=60&from=...&to=...
```

پاسخ آرایه‌ای است با کلیدهای تک‌حرفی:

| کلید | معنی |
| --- | --- |
| `s` | وضعیت درخواست (`ok` یا `error`) |
| `t` | تایم‌استمپ هر کندل |
| `o` | قیمت باز شدن |
| `h` | بالاترین قیمت |
| `l` | پایین‌ترین قیمت |
| `c` | قیمت بسته شدن |
| `v` | حجم |

همهٔ فیلترها به‌صورت query parameter فرستاده می‌شوند.

## نکات

- پیش از ثبت سفارش، `price_precision` و `amount_precision` همان بازار را رعایت کن؛ در غیر این صورت خطای اعتبارسنجی می‌گیری.
- `symbol` همیشه جفت‌ارز چسبیده است مثل `BTCUSDT`، نه `BTC/USDT`.
- برای قیمت لحظه‌ای، `price` در لیست بازارها به‌روز ولی snapshot است؛ برای دقت بیشتر وب‌سوکت را ببین.

## منابع رسمی

- <https://developers.wallex.ir/docs/basic-services-markets>
- <https://developers.wallex.ir/docs/generated/get-market-depth>
