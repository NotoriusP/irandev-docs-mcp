---
title: سفارش‌های اسپات نوبیتکس (Spot Orders)
topic: spot-orders
keywords:
  - نوبیتکس
  - سفارش اسپات
  - orders add
  - cancel
  - trades list
  - TRADE
  - READ
  - margin
  - تعهدی
---

# سفارش‌های اسپات

همهٔ مسیرهای این تاپیک احرازشده‌اند (امضای Ed25519، تاپیک `auth-and-keys`). سطح دسترسی لازم را روی همان صفحهٔ هر API در داک نوبیتکس چک کن.

## مسیرهای خواندن (READ)

| مسیر | کاربرد |
| --- | --- |
| `GET /users/profile` | اطلاعات پروفایل |
| `GET /market/orders/list` | لیست سفارش‌های باز/تاریخچه (با `fromId` برای صفحه‌بندی) |
| `GET /market/orders/status` | وضعیت یک سفارش |
| `GET /market/trades/list` | لیست معاملات انجام‌شده |

برای شروع امن، کلید فقط با `READ` بساز تا هیچ معامله یا برداشتی انجام نشود.

## مسیرهای معامله (TRADE)

| مسیر | کاربرد |
| --- | --- |
| `POST /market/orders/add` | ثبت سفارش اسپات |
| `POST /market/orders/batch-add` | ثبت گروهی سفارش |
| `POST /market/orders/update-status` | تغییر وضعیت سفارش |
| `POST /market/orders/cancel-old` | لغو سفارش‌های قدیمی‌تر از زمان مشخص (نمونهٔ امضا در تاپیک احراز هویت) |
| `POST /market/orders/cancel-batch` | لغو گروهی سفارش‌ها |

بدنهٔ سفارش شامل نماد بازار، نوع (خرید/فروش)، قیمت و حجم است؛ قالب دقیق و مقادیر مجاز هر فیلد را در صفحهٔ «ثبت سفارش» داک نوبیتکس ببین، چون بسته به نوع سفارش (limit/market و…) فرق می‌کند.

## تعهدی و کیف پول

معاملات تعهدی (مارجین) و عملیات کیف پول (واریز، برداشت، انتقال داخلی) بخش‌های جدا در داک نوبیتکس دارند و به دسترسی‌های متناظر (`TRADE`، `WITHDRAW`، `DEPOSIT`، `WALLET_TRANSFER`) نیاز دارند. برای برداشت حتماً دفتر آدرس و محدودیت‌های امنیتی همان بخش را رعایت کن.

## منابع رسمی

- <https://apidocs.nobitex.ir/spot_trade/معاملات-اسپات>
- <https://apidocs.nobitex.ir/api_key/api-key-guide>
- <https://apidocs.nobitex.ir/getting-started>
