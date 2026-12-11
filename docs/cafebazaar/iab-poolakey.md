---
title: پرداخت درون‌برنامه‌ای بازار با پولکی (Poolakey IAB)
topic: iab-poolakey
keywords:
  - بازار
  - پولکی
  - poolakey
  - iab
  - پرداخت درون برنامه‌ای
  - Payment
  - connect
  - purchase
  - subscription
---

# پرداخت درون‌برنامه‌ای بازار با «پولکی»

بازار برای Android کتابخانهٔ «پولکی» را ارائه می‌دهد. برنامه مستقیم با اپ بازار صحبت می‌کند؛ بازار کل فرایند پرداخت را مدیریت می‌کند و جزئیات تراکنش (شماره سفارش، زمان، مبلغ) را به برنامه برمی‌گرداند. کلید عمومی RSA برنامه را از پنل پرداخت بازار (دکمهٔ RSA) بگیر.

## اتصال

```kotlin
val payment = Payment(context = this, config = paymentConfiguration)

val paymentConnection = payment.connect {
    connectionSucceed { /* اتصال موفق */ }
    connectionFailed { throwable -> /* اتصال ناموفق */ }
    disconnected { /* قطع اتصال */ }
}
```

```kotlin
// ساخت config با کلید عمومی
// PaymentConfiguration(
//     rsaPublicKey = "YOUR_RSA_PUBLIC_KEY",
//     ...
// )
```

راهنمای کامل ساخت کانفیگ و افزودن کتابخانه در صفحهٔ «پولکی» داک بازار است.

## جریان خرید

1. به بازار وصل شو (`connect`) و فقط بعد از موفقیت اتصال ادامه بده.
2. خرید محصول (`inapp`) یا شروع اشتراک (`subs`) را با شناسهٔ محصول و `developerPayload` شروع کن؛ payload را موقع برگشت برای تطبیق با کاربر خودت چک کن.
3. نتیجه را بر اساس پاسخ بازار مدیریت کن؛ خرید مصرفی را با `consume` تحویل بده، خرید غیرمصرفی و اشتراک را بدون consume نگه دار.
4. در شروع برنامه خریدهای قبلی کاربر و اشتراک‌های فعالش را بازیابی کن (خرید مصرفی‌ای که قبل از تحویل برنامه بسته شده همین‌جا پیدا می‌شود).
5. هنگام خروج، اتصال را disconnect کن.

مثل مایکت، اینجا هم محصولات داخل پنل تعریف می‌شوند: قیمت را نمی‌توانی از کد عوض کنی و شناسهٔ محصول تعریف‌شده قابل تغییر نیست (فقط غیرفعال می‌شود).

## فلاتر و یونیتی

برای Flutter کتابخانهٔ رسمی `flutter_poolakey` هست (همان مخزن `cafebazaar/flutter_poolakey`):

```dart
await FlutterPoolakey.init(RSA_PUBLIC_KEY, onDisconnected: () {
  // reconnect
});

PurchaseInfo purchaseInfo =
    await FlutterPoolakey.purchase('PRODUCT_ID', payload: 'DEVELOPER_PAYLOAD');
```

متدهای کتابخانه شامل دریافت خریدها، اشتراک‌ها، جزئیات SKU محصول و اشتراک و بررسی وضعیت اشتراک آزمایشی است. برای دریافت خریدها و اشتراک‌ها کاربر باید وارد حساب بازار شده باشد، وگرنه `PlatformException` می‌گیری. راهنمای پولکی با یونیتی هم در داک بازار هست.

## API قدیمی AIDL نسخهٔ ۳

بازار یک رفرنس قدیمی‌تر هم دارد که API پرداخت درون‌برنامه‌ای را در فایل `IInAppBillingService.aidl` تعریف می‌کند (متدهایی مثل `getSkuDetails` و `getBuyIntent` و کدهای بازگشتی در کلید `RESPONSE_CODE`). برای پروژهٔ جدید راهنمای پولکی را مبنا بگیر و این رفرنس را فقط برای کدهای قدیمی بخوان.

## منابع رسمی

- <https://developers.cafebazaar.ir/fa/guidelines/in-app-billing/implementation/kotlin>
- <https://developers.cafebazaar.ir/fa/guidelines/in-app-billing/implementation/flutter>
- <https://developers.cafebazaar.ir/fa/guidelines/in-app-billing/intro>
