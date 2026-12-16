---
title: شروع کار با APIهای بلد (Overview)
topic: overview
keywords:
  - بلد
  - balad
  - services.balad.ir
  - کلید عمومی
  - کلید خصوصی
  - نقشه
---

# شروع کار با APIهای بلد

با سرویس‌های بلد می‌توانی نقشه را در محصولت نمایش بدهی، مکان را جست‌وجو کنی و بین آدرس و مختصات تبدیل انجام بدهی.

## دو نوع کلید

| نوع کلید | محل استفاده | ارسال |
| --- | --- | --- |
| کلید عمومی | مرورگر (نمایش نقشه) | داخل نشانی style یا صفحه |
| کلید خصوصی | سرور | هدر `Authorization: Bearer <BALAD_API_KEY>` |

کلید خصوصی را هرگز در مرورگر نگذار. هنگام ساخت کلید در داشبورد، سرویس‌های مجاز و IP یا Origin مجاز را محدود کن.

## آدرس‌های پایه

| سرویس | آدرس |
| --- | --- |
| جست‌وجوی مکان و آدرس | `https://search.services.balad.ir/v5/service/` |
| جست‌وجو با نوع نتیجه | `https://search.services.balad.ir/v4/service/{result_types}/` |
| تبدیل آدرس به نقطه | `https://search.services.balad.ir/v5/geocoding/` |
| تبدیل نقطه به آدرس | `https://reverse-geocoding.services.balad.ir/v1/` |
| نقشهٔ برداری | `https://tile-vector.services.balad.ir/styles/vector.json?api_key=<PUBLIC_API_KEY>` |

## تاپیک‌ها

| نیاز | تاپیک |
| --- | --- |
| کدهای وضعیت و خطاهای دسترسی | `errors` |
| تبدیل آدرس به مختصات | `geocoding` |
| تبدیل مختصات به آدرس | `reverse-geocoding` |
| جست‌وجوی مکان | `search` |

## منابع رسمی

- <https://services.balad.ir/dashboard/docs>
- کدهای وضعیت: <https://services.balad.ir/dashboard/docs/status-codes>
