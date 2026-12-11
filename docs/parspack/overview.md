---
title: معرفی و احراز هویت API پارس‌پک (Overview)
topic: overview
keywords:
  - پارس‌پک
  - parspack
  - سرور ابری
  - api key
  - bearer
  - احراز هویت
---

# معرفی و احراز هویت API پارس‌پک

API پارس‌پک برای مدیریت منابع ابری (ماشین مجازی، شبکه و سرورها) از طریق HTTP است. محصولات پارس‌پک شامل سرور ابری، PaaS، فضای ذخیره‌سازی ابری (S3)، CDN و دامنه است؛ هر محصول داک خودش را دارد.

## آدرس پایه

```text
https://my.parspack.com/cserver/api/v1
```

مسیرهای عمومی (مثل لیست پلن‌ها) زیر `cserver/api/public/v1` هستند.

## ساخت توکن و احراز هویت

1. وارد پنل کاربری پارس‌پک شو.
2. از منوی **سرور ابری** به بخش **API** برو.
3. توکن احراز هویت بساز و کپی کن. توکن بعد از صدور قابل مشاهده یا ویرایش مجدد نیست؛ در جای امن نگهش دار.

```http
Authorization: Bearer {YOUR_AUTH_KEY}
```

- توکن PaaS جدا است و از بخش **API Keys** پنل PaaS ساخته می‌شود (به تاپیک `paas` ببین).
- همیشه از HTTPS استفاده کن و توکن را در مخزن عمومی منتشر نکن. در صورت مشکوک‌بودن به افشا، از پنل حذفش کن و توکن جدید بساز.

## متدهای HTTP

| متد | کاربرد |
| --- | --- |
| `GET` | دریافت اطلاعات منابع |
| `POST` | ایجاد منابع جدید |
| `PUT` | به‌روزرسانی منابع موجود |
| `DELETE` | حذف منابع |

## نمونه

```bash
curl --location 'https://my.parspack.com/cserver/api/public/v1/vms?page=1&per_page=20' \
  --header 'Accept: application/json' \
  --header 'Authorization: Bearer {YOUR_AUTH_KEY}'
```

## منابع رسمی

- <https://docs.parspack.com/reference/api/instructions/>
- <https://docs.parspack.com/reference/api/cloud-server/>
- <https://docs.parspack.com/>
