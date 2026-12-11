---
title: شروع کار با API نوبیتکس (Getting Started)
topic: overview
keywords:
  - نوبیتکس
  - nobitex
  - رمزارز
  - exchange api
  - apiv2.nobitex.ir
  - testnet
---

# شروع کار با API نوبیتکس

نوبیتکس صرافی رمزارز ایرانی است و REST API عمومی و احرازشده دارد (اسپات، تعهدی/مارجین، کیف پول و وب‌سوکت).

## آدرس پایه

```text
https://apiv2.nobitex.ir
```

- درخواست‌ها را از IP ایران بفرست.
- در هر درخواست یک هدر `User-Agent` با نام و نسخهٔ برنامه‌ات بگذار.
- محیط آزمایشی (Testnet) هم هست: `https://testnetapiv2.nobitex.ir`.

## دو مدل دسترسی

| مدل | کاربرد |
| --- | --- |
| **عمومی** | بدون توکن و کلید؛ دادهٔ بازار (تاپیک `market-data`) |
| **احرازشده با کلید API** | اطلاعات حساب و معامله؛ با امضای Ed25519 (تاپیک `auth-and-keys`) |
| **توکن** | روش قدیمی‌تر با هدر `Authorization: Token ...` که هنوز پشتیبانی می‌شود |

## نقشهٔ تاپیک‌ها

| نیاز | تاپیک |
| --- | --- |
| کلید API و امضا | `auth-and-keys` |
| آمار، دفتر سفارش، معاملات اخیر و کندل | `market-data` |
| ثبت و مدیریت سفارش اسپات | `spot-orders` |
| خطاها | `errors` |

## منابع رسمی

- <https://apidocs.nobitex.ir/getting-started>
- <https://apidocs.nobitex.ir/>
- <https://nobitex.ir/api-docs/>
