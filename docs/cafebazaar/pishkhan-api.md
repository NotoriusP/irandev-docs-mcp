---
title: API پیشخان بازار؛ انتشار برنامه و CI/CD (Pishkhan API)
topic: pishkhan-api
keywords:
  - بازار
  - پیشخان
  - pishkhan api
  - انتشار
  - رهانش
  - cicd
  - staged rollout
---

# API پیشخان بازار

با «API پیشخان بازار» می‌توانی بخش‌هایی از مدیریت برنامه را بدون مراجعه به پیشخان انجام بدهی؛ مهم‌ترین کاربردش انتشار پیوسته (CI/CD) است: بارگذاری و انتشار نسخهٔ جدید برنامه از خط فرمان یا پایپلاین، به‌جای آپلود دستی در پنل.

## احراز هویت

توکن مخصوص هر برنامه (هدر `CAFEBAZAAR-PISHKHAN-API-SECRET`) که از بخش «API پیشخان بازار» در پیشخان ساخته می‌شود؛ روش ساخت در تاپیک `overview` آمده است.

## اطلاعاتی که API برمی‌گرداند

در پاسخ رهانش (نسخهٔ منتشرشده)، فیلدهایی مثل این‌ها می‌آیند:

| فیلد | توضیح |
| --- | --- |
| `creation_date` | تاریخ ایجاد رهانش |
| `packages` | لیست بسته‌های بارگذاری‌شده با `apk_size`، `sha1_hash`، `version_code`، `version_name`، `api_level`، `target_api_level`، `upload_date` و `cpu_architectures` |
| `auto_publish` | انتشار خودکار رهانش پس از بررسی |
| `staged_rollout_percentage` | درصد رهانش تدریجی |
| `changelog_fa` / `changelog_en` | توضیحات نسخه به فارسی و انگلیسی |

## نکته‌ها

- فایل‌های پیوست بسته (expansion) با این نسخه از API قابل بارگذاری نیستند؛ آن‌ها را قبل از انتشار از بخش رهانش‌های پیشخان آپلود کن.
- رهانش تدریجی و انتشار خودکار از همان فیلدهای بالا کنترل می‌شوند؛ برای CI/CD معمولاً `auto_publish` را روشن می‌گذاری تا نسخه بعد از تأیید بازار منتشر شود.

## منابع رسمی

- <https://developers.cafebazaar.ir/fa/guidelines/feature/pishkhan-api>
- <https://developers.cafebazaar.ir/fa/guidelines/in-app-billing/api/setting-up-new>
