---
title: معرفی پلتفرم برنامه و برنامک ایتا (Overview)
topic: overview
keywords:
  - ایتا
  - eitaa
  - mini app
  - برنامک
  - webapp
  - sdk
---

# معرفی پلتفرم برنامه و برنامک ایتا

ایتا برای توسعه‌دهندگان «برنامه» (web app) و «برنامک» (mini app) داخل پیام‌رسان ارائه می‌دهد. برنامک با SDK جاوااسکریپت ایتا در `window.Eitaa.WebApp` کار می‌کند و داده‌های کاربر از `initData` می‌آید.

## شروع سریع

1. در `eitaa.com/myminiapp_app` برنامه را ثبت کن و `token` برنامه را بگیر.
2. اسکریپت رسمی را در `<head>` و قبل از هر اسکریپت دیگری اضافه کن:

```html
<script src="https://developer.eitaa.com/eitaa-web-app.js"></script>
```

3. بعد از بارگذاری، `window.Eitaa.WebApp` در دسترس است.

> فایل SDK را دانلود و محلی ذخیره نکن؛ همیشه از آدرس رسمی بارگذاری کن تا نسخهٔ جدید و اصلاحات امنیتی را بگیری.

## داده‌های اولیه (initData)

- `window.Eitaa.WebApp.initData` — رشتهٔ خام؛ فقط این را به سرور بفرست و **در سرور** اعتبارسنجی کن.
- `window.Eitaa.WebApp.initDataUnsafe` — شیء پارس‌شده؛ به آن اعتماد نکن.

## سایر فیلدهای مهم WebApp

`version`، `platform`، `colorScheme`، `themeParams`، `isExpanded`، `isActive`، `isFullscreen`، `viewportHeight`، `viewportStableHeight`، `headerColor`، `backgroundColor`، `MainButton`، `BackButton`، `SettingsButton`، `HapticFeedback`، `BiometricManager` و سنسورها (شتاب‌سنج، ژیروسکوپ، جهت دستگاه).

متدهای پرکاربرد: `ready()`، `expand()`، `close()`، `openLink(url)`، `openEitaaLink(url)`، `showPopup`، `showAlert`، `showConfirm`، `showScanQrPopup`، `requestContact`، `requestWriteAccess`، `setHeaderColor`، `setBackgroundColor`، `onEvent`/`offEvent`.

## نکته‌های سازگاری

- بعضی قابلیت‌ها فقط اندروید هستند (مثل سنسورها، `downloadFile`، `enableWindowSecure`، `requestToggleSpeaker`)؛ با `isVersionAtLeast(version)` نسخهٔ کیت را چک کن.
- theme را از `themeParams` و متغیرهای CSS (`var(--tg-color-scheme)`، `var(--tg-viewport-height)`) بخوان تا در حالت dark/light درست بمانی.
- برای درخواست شمارهٔ تلفن از `requestContact` استفاده کن و ورود کاربر را فقط به شمارهٔ تماس وابسته نکن (الزام انتشار).

## قوانین

قوانین برنامک‌ها: <https://eitaa.com/pg/terms/mini-apps>

## منابع رسمی

- <https://developer.eitaa.com/docs/Home>
- <https://developer.eitaa.com/docs/Develop/JsSDK>
