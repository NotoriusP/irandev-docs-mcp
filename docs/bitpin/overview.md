---
title: شروع کار با API بیت‌پین (Overview)
topic: overview
keywords:
  - بیت‌پین
  - bitpin
  - api.bitpin.ir
  - api/v1
  - BTC_IRT
  - بازار
---

# شروع کار با API بیت‌پین

بیت‌پین یک صرافی ایرانی رمزارز است. API آن با پیشوند `/api/v1` روی `https://api.bitpin.ir` سرو می‌شود و مسیرها بر اساس دامنه دسته‌بندی شده‌اند:

| پیشوند | کاربرد |
| --- | --- |
| `mkt/` | بازارها و ارزها |
| `mth/` | دادهٔ بازار: اردربوک و معاملات |
| `odr/` | سفارش‌ها |
| `wlt/` | کیف پول |
| `usr/` | احراز هویت و اطلاعات کاربر |

## آدرس پایه

```text
https://api.bitpin.ir/api/v1
```

## عمومی و خصوصی

| اندپوینت | احراز هویت |
| --- | --- |
| `GET /mkt/markets/` | ندارد |
| `GET /mth/orderbook/{symbol}/` | ندارد |
| `GET /mth/matches/{symbol}/` | ندارد |
| `GET /odr/orders/` | Bearer token |
| `GET /wlt/wallets/` | Bearer token |

اندپوینت‌های خصوصی بدون توکن پاسخ `401` می‌دهند:

```json
{ "detail": "Authentication credentials were not provided." }
```

## قالب نماد بازار

نمادها با **زیرخط** جدا می‌شوند، نه چسبیده:

```text
BTC_IRT      بیت‌کوین به تومان
BTC_USDT     بیت‌کوین به تتر
```

اگر جایی از `BTCIRT` استفاده کنی، بازار پیدا نمی‌شود.

## تاپیک‌ها

| نیاز | تاپیک |
| --- | --- |
| لیست بازارها، اردربوک، معاملات | `market-data` |
| توکن، ورود و دسترسی حساب | `auth-and-tokens` |
| خطاها | `errors` |

## نکات

- پاسخ‌ها JSON ساده‌اند و پوشش `data`/`result` ندارند؛ خودِ آرایه یا آبجکت برگردانده می‌شود.
- بیشتر اعداد قیمت و حجم به‌صورت **رشته** برمی‌گردند تا دقت اعشاری از دست نرود.
- `docs.bitpin.ir` یک اپلیکیشن تک‌صفحه‌ای است؛ متن هر اندپوینت با اجرای جاوااسکریپت نمایش داده می‌شود. صفحات این کاتالوگ بر اساس پاسخ‌های واقعی همان API و عنوان‌های رسمی مستندات نوشته شده‌اند.

## منابع رسمی

- <https://docs.bitpin.ir/v1/docs/Introduction/bitpin-api-documentation>
- صفحهٔ تغییرات: <https://docs.bitpin.ir/v1/docs/deprecations>
