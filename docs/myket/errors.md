---
title: خطاهای API مایکت (Errors)
topic: errors
keywords:
  - مایکت
  - خطا
  - messageCode
  - SkuAlreadyConsumed
  - 401
  - 400
---

# خطاهای مایکت

## ساختار پاسخ خطا (سمت سرور)

```json
{
  "code": 500,
  "messageCode": "InternalError",
  "translatedMessage": "خطایی رخ داده است."
}
```

روی `messageCode` شاخه بزن، نه روی متن فارسی.

## خطاهای مدیریت محصول (ساخت گروهی)

| HTTP | `messageCode` | علت |
| --- | --- | --- |
| `400` | `SkuListIsRequired` | لیست محصولات خالی است |
| `400` | `SkuBatchLimitExceeded` | بیش از ۲۰۰ محصول در یک درخواست |
| `400` | `SkuIdIsDuplicate` | شناسه تکراری است یا از قبل ثبت شده (بدون حساسیت به حروف) |
| `400` | `SkuIdIsRequired` | شناسهٔ محصول ارسال نشده یا خالی است |
| `400` | `SkuIdMaxLengthExceeded` | شناسه بیش از ۱۰۰ کاراکتر است |
| `400` | `SkuTitleIsRequired` | عنوان فارسی ارسال نشده یا خالی است |
| `400` | `SkuTitleMaxLengthExceeded` | عنوان بیش از ۱۵۰ کاراکتر است |
| `400` | `SkuPriceMinValueNotReached` | قیمت کمتر از ۱٬۰۰۰ ریال یا ارسال نشده |
| `400` | `SkuPriceMaxValueExceeded` | قیمت بیش از ۲ میلیارد ریال |
| `400` | `InValidSkuFormat` | اطلاعات محصول نامعتبر است؛ مثلاً عضو `null` در آرایه |
| `401` | — | توکن نامعتبر است یا به این برنامه دسترسی ندارد |
| `500` | — | خطای داخلی سرور |

بدنهٔ غیر JSON هم `400` می‌دهد.

## مصرف خرید

| HTTP | `messageCode` | علت |
| --- | --- | --- |
| `400` | `SkuAlreadyConsumed` | محصول قبلاً مصرف شده است |
| `500` | `InternalError` | خطای داخلی سرور |

## نکته‌های رفع خطا

- ساخت گروهی اتمیک است: اگر یک محصول نامعتبر یا تکراری باشد، کل درخواست رد می‌شود و هیچ محصولی ثبت نمی‌شود. بعد از `500` یا قطع اتصال، قبل از retry لیست محصولات را چک کن؛ ممکن است ثبت شده باشند ولی پاسخ را نگرفته باشی.
- خطای خرید در اپ معمولاً از این‌هاست: SKU با حروف اشتباه، مصرف‌نشدن خرید قبلی (برای محصول مصرفی باید اول `queryInventory` و `consume` شود)، یا صدا زدن متدها قبل از موفقیت `startSetup`.

## منابع رسمی

- <https://myket.ir/docs/technical/services/manage-products/>
- <https://myket.ir/docs/technical/services/consume-purchase/>
- <https://myket.ir/docs/technical/services/purchase-validation/>
