---
title: انتشار نسخهٔ جدید با API مایکت (Publish Release)
topic: publish-release
keywords:
  - مایکت
  - انتشار نسخه
  - publish
  - release-bundle
  - cicd
  - بسته انتشار
  - staged rollout
---

# انتشار نسخه با API مایکت

جریان کلی: اطلاعات بسته را بساز/ویرایش کن ← فایل APK را آپلود کن ← بسته را برای بررسی بفرست. همهٔ درخواست‌ها با هدر `X-Access-Token` و زیر مسیر `/api/partners/applications/{PACKAGE_NAME}` هستند.

## لیست بسته‌ها

```http
GET /release-bundle?status={STATUS}&offset={OFFSET}&limit={LIMIT}
```

- `status` اختیاری: `JustCreated`، `WaitingForApproval`، `Rejected`، `Approved`، `RolledBack`.
- `offset` بزرگ‌تر از صفر و `limit` بین ۱ تا ۲۰.
- پاسخ شامل `eol` (پایان فهرست) و آرایهٔ `releases` با اطلاعاتی مثل شمارهٔ نسخه، وضعیت تأیید، معماری، حداقل SDK و اندازهٔ فایل است.

## ساخت یا ویرایش بسته

```http
PUT /release-bundle
Content-Type: application/json

{
  "title": "عنوان نسخه",
  "stagedRolloutPercent": 100,
  "translationInfos": [
    { "description": "Release notes in English", "language": "en" },
    { "description": "توضیحات نسخه به فارسی", "language": "fa" }
  ]
}
```

`stagedRolloutPercent` درصد کاربرانی را مشخص می‌کند که نسخهٔ جدید را می‌گیرند (انتشار تدریجی). اگر بسته‌ای وجود داشته باشد همین `PUT` ویرایشش می‌کند، وگرنه بستهٔ جدید می‌سازد.

## آپلود فایل نسخه

```http
PUT /release-bundle/upload   (multipart/form-data)
```

حجم فایل حداکثر ۵۰۰ مگابایت؛ برای فایل‌های بزرگ‌تر از پنل توسعه‌دهندگان استفاده کن.

## ارسال برای بررسی و حذف

```http
POST   /release-bundle/commit     { "isManualPublish": false, "message": "Please review" }
DELETE /release-bundle            حذف بستهٔ جاری
DELETE /release-bundle/revert     لغو درخواست بررسی
```

با `isManualPublish=false` نسخه بعد از تأیید خودکار منتشر می‌شود؛ با `true` انتشار دستی است و `message` برای مدیر بررسی می‌رود. پاسخ موفق `200` است؛ بستهٔ ناموجود، دسترسی نداشتن، اطلاعات ناقص یا نسخهٔ در حال بررسی خطا می‌دهند.

## منابع رسمی

- <https://myket.ir/docs/technical/services/publish-release/>
- <https://myket.ir/docs/technical/version-rollout/>
- <https://myket.ir/docs/technical/publish-multiple-apk/>
