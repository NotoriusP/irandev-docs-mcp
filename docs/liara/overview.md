---
title: معرفی و احراز هویت API لیارا (Overview)
topic: overview
keywords:
  - لیارا
  - liara
  - api key
  - bearer
  - teamID
  - احراز هویت
---

# معرفی و احراز هویت API لیارا

API لیارا مجموعه‌ای از endpointهای HTTP برای مدیریت منابع ابری (برنامه‌ها، دیتابیس‌ها، دیسک‌ها، دامنه‌ها و Object Storage) است.

## آدرس‌های پایه

- API اصلی و حساب: `https://api.liara.ir`
- مدیریت Object Storage: `https://storage-service.liara.ir`
- هر محصول ممکن است آدرس مخصوص خودش را داشته باشد؛ مستندات همان محصول را ببین.

## ساخت کلید و احراز هویت

1. وارد پنل شو: <https://console.liara.ir>
2. منوی **API** → تعیین مدت اعتبار → **ساخت کلید جدید**.
3. کلید را در هدر بفرست:

```http
Authorization: Bearer $TOKEN
```

## شناسهٔ تیم (teamID)

اگر می‌خواهی روی منابع یک تیم کار کنی، پارامتر `teamID` را هم در درخواست بفرست.

## نمونه

```bash
curl --request GET \
  --url https://api.liara.ir/v1/me \
  --header "Authorization: Bearer TOKEN"
```

پاسخ شامل اطلاعات کاربر، `databaseVersions`، `defaultDatabaseVersions` و `plans` است.

## منابع رسمی

- <https://docs.liara.ir/references/api/about/>
- <https://github.com/liara-cloud/openapi>
