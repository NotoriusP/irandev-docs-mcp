---
title: صحت‌سنجی خرید، مدیریت محصول و مصرف در سرور مایکت
topic: server-validation
keywords:
  - مایکت
  - صحت سنجی خرید
  - verify
  - products
  - sku
  - consume
  - X-Access-Token
---

# API سمت سرور مایکت

همهٔ مسیرها زیر این پایه‌اند و هدر `X-Access-Token: YOUR_ACCESS_TOKEN` می‌خواهند:

```text
https://developer.myket.ir/api/partners/applications/{PACKAGE_NAME}
```

این APIها فقط از سرور خودت صدا زده شوند.

## صحت‌سنجی خرید

```http
POST /purchases/products/{SKU_ID}/verify
Content-Type: application/json

{ "tokenId": "PURCHASE_TOKEN" }
```

- `SKU_ID` به بزرگی/کوچکی حروف حساس است.
- پاسخ موفق: `purchaseState` (`0` موفق، `1` ناموفق)، `purchaseTime` (میلی‌ثانیه)، `developerPayload` و `consumptionState` (`0` مصرف‌نشده، `1` مصرف‌شده)؛ نوع پاسخ `androidpublisher#productPurchase` است.
- پاسخ خطا ساختار `code` + `messageCode` + `translatedMessage` دارد (مثل `500` / `InternalError`).

## مدیریت محصولات

| عملیات | مسیر |
| --- | --- |
| لیست محصولات | `GET /products?limit=10&offset=0` (پیش‌فرض `limit=100`، حداکثر ۱۰۰۰) |
| ساخت محصول مصرف‌شدنی | `POST /products` با `skuId`، `farsiTitle`، `price`، `isActive` |
| ساخت گروهی (حداکثر ۲۰۰) | `POST /products/batch` با آرایهٔ JSON مستقیم |
| ویرایش محصول | `PUT /products/{SKU_ID}`؛ فقط فیلدهای تغییریافته |

محدودیت‌های محصول: `skuId` حداکثر ۱۰۰ کاراکتر و `farsiTitle` حداکثر ۱۵۰ کاراکتر؛ `price` به **ریال**، حداقل ۱٬۰۰۰ و حداکثر ۲٬۰۰۰٬۰۰۰٬۰۰۰ ریال. یکتایی SKU بدون حساسیت به حروف بررسی می‌شود، ولی در خرید/صحت‌سنجی/مصرف باید دقیقاً همان شکل ثبت‌شده را بفرستی.

## مصرف خرید با API (پشتیبانی)

وقتی خریدی انجام شده ولی کاربر محصول را نگرفته و پشتیبانی تحویلش داده، می‌توانی از سرور مصرفش کنی:

```http
PUT /purchases/products/{SKU_ID}/tokens/{TOKEN}/consume
```

فقط برای محصولات مصرف‌شدنی و فقط Server to Server. اگر خرید و تحویل در اپ درست انجام شده باشد معمولاً به این API نیازی نیست.

## منابع رسمی

- <https://myket.ir/docs/technical/services/purchase-validation/>
- <https://myket.ir/docs/technical/services/manage-products/>
- <https://myket.ir/docs/technical/services/consume-purchase/>
