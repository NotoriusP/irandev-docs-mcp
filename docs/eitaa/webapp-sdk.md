---
title: کیت توسعهٔ برنامک ایتا (Eitaa WebApp SDK)
topic: webapp-sdk
keywords:
  - sdk
  - Eitaa.WebApp
  - initData
  - MainButton
  - BackButton
  - themeParams
---

# کیت توسعهٔ برنامک ایتا

پس از بارگذاری `https://developer.eitaa.com/eitaa-web-app.js`، شیء `window.Eitaa.WebApp` در دسترس است.

## فیلدهای اصلی

| مقدار | نوع | توضیح |
| --- | --- | --- |
| `initData` | String | داده خام برای اعتبارسنجی در سرور |
| `initDataUnsafe` | Object | داده پارس‌شده؛ غیرقابل اعتماد |
| `version` | String | نسخهٔ SDK کاربر |
| `platform` | String | پلتفرم ایتا |
| `colorScheme` | String | `light` یا `dark` |
| `themeParams` | Object | رنگ‌های تم |
| `isExpanded` / `isFullscreen` / `isActive` | Boolean | وضعیت صفحه |
| `viewportHeight` / `viewportStableHeight` | Float | ارتفاع نمای قابل مشاهده |
| `headerColor` / `backgroundColor` / `bottomBarColor` | String | رنگ‌ها (`#RRGGBB`) |
| `MainButton` / `BackButton` / `SettingsButton` | Object | کنترل دکمه‌ها |
| `HapticFeedback` | Object | بازخورد لمسی |
| `BiometricManager` | Object | احراز هویت بیومتریک (v1.6، اندروید) |

## متدهای مهم

- `ready()`: بگو UI آماده است؛ بعد از احراز هویت اولیه صدا بزن.
- `expand()`: برنامک را تا تمام ارتفاع باز کن.
- `close()`: بستن برنامک.
- `openLink(url [, options])`: باز کردن لینک در مرورگر خارجی؛ فقط در پاسخ به تعامل کاربر قابل صدا زدن است. **درگاه پرداخت باید با همین متد و خارج از محیط ایتا باز شود.**
- `openEitaaLink(url)`: باز کردن لینک ایتا داخل خود ایتا.
- `showPopup(params [, cb])`، `showAlert(message)`، `showConfirm(message)`.
- `showScanQrPopup(params)` / `closeScanQrPopup()` (اندروید).
- `requestContact(cb)`: درخواست شمارهٔ تلفن با تأیید کاربر؛ آرگومان دوم دادهٔ تماس با hash است که باید مثل `initData` اعتبارسنجی شود.
- `requestWriteAccess(cb)`: درخواست اجازهٔ ارسال پیام به کاربر.
- `setHeaderColor`، `setBackgroundColor`، `setBottomBarColor`.
- `enableClosingConfirmation()` / `disableClosingConfirmation()`.
- `enableVerticalSwipes()` / `disableVerticalSwipes()` (اندروید).
- `onEvent(eventType, handler)` / `offEvent(eventType, handler)`.
- `isVersionAtLeast(version)`: بررسی نسخهٔ کیت.
- `downloadFile(params)`، `enableWindowSecure()` / `disableWindowSecure()`، `requestToggleSpeaker()` (اندروید، نسخه‌های ۱٫۴ تا ۱٫۶).

## نمونهٔ حداقلی

```html
<!doctype html>
<html lang="fa">
  <head>
    <meta charset="utf-8" />
    <script src="https://developer.eitaa.com/eitaa-web-app.js"></script>
  </head>
  <body>
    <button id="pay">پرداخت</button>
    <script>
      const app = window.Eitaa.WebApp;
      app.ready();
      app.expand();
      document.getElementById("pay").addEventListener("click", () => {
        fetch("/api/login", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ initData: app.initData }),
        });
        app.openLink("https://gateway.example.ir/pay/123");
      });
    </script>
  </body>
</html>
```

## نکته‌ها

- `initData` را فقط در سرور اعتبارسنجی کن؛ `initDataUnsafe` برای نمایش اولیه است.
- theme را از `themeParams` بخوان و برای dark/light طرح گرافیکی داشته باش.
- متغیرهای CSS `var(--tg-color-scheme)`، `var(--tg-viewport-height)` و `var(--tg-viewport-stable-height)` را به کار ببر.

## منابع رسمی

- <https://developer.eitaa.com/docs/Develop/JsSDK>
