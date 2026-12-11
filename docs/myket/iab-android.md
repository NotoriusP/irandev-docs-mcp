---
title: خرید درون‌برنامه‌ای مایکت در اندروید (IAB)
topic: iab-android
keywords:
  - مایکت
  - iab
  - in-app billing
  - IabHelper
  - billing client
  - purchase
  - consume
  - kotlin
  - java
---

# خرید درون‌برنامه‌ای مایکت در Android

ابزار رسمی، کتابخانهٔ **Myket Billing Client** است (نسخهٔ مستندشدهٔ فعلی: `2.3`). پروژهٔ نمونهٔ رسمی: <https://github.com/myketstore/billing-sample-android>

## نصب

مخزن Maven مایکت را اضافه کن:

```kotlin
// settings.gradle.kts
dependencyResolutionManagement {
    repositories {
        google()
        mavenCentral()
        maven("https://maven.myket.ir")
    }
}
```

```kotlin
// build.gradle.kts
dependencies {
    implementation("ir.myket:billing:2.3")
}
```

حداقل نسخه: Android 5.0 (API 21)، Compile SDK 34 به بالا، Java 11+.

## کلید عمومی

کلید عمومی Base64 برنامه را از پنل توسعه‌دهندگان بگیر و در `BuildConfig` بگذار:

```kotlin
buildConfigField("String", "IAB_PUBLIC_KEY", "\"YOUR_BASE64_ENCODED_PUBLIC_KEY\"")
```

کتابخانه از `manifestPlaceholders` استفاده می‌کند؛ مقدارهای پیش‌فرض تک‌فروشگاهی برای مایکت (`ir.mservices.market` و آدرس `ir.mservices.market.InAppBillingService.BIND`) در داک رسمی آمده‌اند. برای خروجی چندفروشگاهی (مایکت + بازار) از Product Flavor استفاده کن تا منطق پرداخت یکی بماند و فقط placeholderها عوض شوند.

## جریان کار

```kotlin
val helper = IabHelper(this, BuildConfig.IAB_PUBLIC_KEY).apply {
    enableDebugLogging(BuildConfig.DEBUG, "MyketBilling")
}

helper.startSetup { result ->
    if (!result.isSuccess) { /* خطای اتصال */ return@startSetup }
    helper.queryInventoryAsync(true, listOf("premium_upgrade", "coin_pack_100")) { result, inventory ->
        // خریدهای پردازش‌نشدهٔ قبلی را اینجا پیدا و تحویل/مصرف کن
    }
}
```

1. **`startSetup`** — قبل از موفقیتش هیچ متد دیگری را صدا نزن.
2. **`queryInventoryAsync`** — در شروع برنامه ضروری است: خرید مصرفی‌ای که قبل از تحویل برنامه بسته شده و خریدهای غیرمصرفی (مثل نسخهٔ حرفه‌ای) همین‌جا برمی‌گردند.
3. **`launchPurchaseFlow(activity, sku, listener, developerPayload)`** — دیالوگ خرید. SKU به حروف حساس است و `developerPayload` حداکثر ۸۰۰ کاراکتر دارد؛ مثلاً شناسهٔ کاربر + هش تراکنش بفرست و موقع برگشت تطبیق بده. در نسخهٔ ۲٫۲ به بعد نیازی به `onActivityResult` دستی نیست.
4. **`consumeAsync`** — فقط برای محصولات **مصرف‌شدنی**؛ بعد از تحویل صدا بزن. محصول غیرمصرفی را هرگز consume نکن، مالکیتش از بین می‌رود.
5. **`dispose()`** — در `onDestroy` برای آزادسازی اتصال و جلوگیری از نشت حافظه.

## فیلدهای Purchase

| متد | توضیح |
| --- | --- |
| `getSku()` / `getOrderId()` | شناسهٔ محصول و شناسهٔ یکتای سفارش |
| `getToken()` | توکن یکتای خرید؛ برای صحت‌سنجی سمت سرور و مصرف |
| `getPurchaseState()` | `0` یعنی خرید موفق |
| `getDeveloperPayload()` | مقداری که موقع شروع خرید فرستادی |
| `getOriginalJson()` / `getSignature()` | دادهٔ خام و امضای دیجیتال برای اعتبارسنجی |

## امنیت

- توکن خرید را در دیتابیس ثبت کن و با آن از تحویل تکراری جلوگیری کن.
- امضا و payload را قبل از تحویل بررسی کن؛ برای تراکنش‌های مهم صحت‌سنجی سمت سرور (تاپیک `server-validation`) را هم انجام بده.
- اگر اپ مایکت روی دستگاه نصب نباشد، کتابخانه به‌صورت خودکار به پرداخت تحت وب (Chrome Custom Tabs) برمی‌گردد.

## منابع رسمی

- <https://myket.ir/docs/technical/iab/android/>
- <https://github.com/myketstore/billing-sample-android>
