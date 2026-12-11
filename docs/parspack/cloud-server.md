---
title: سرور ابری؛ ماشین مجازی با API (Cloud Server)
topic: cloud-server
keywords:
  - پارس‌پک
  - سرور ابری
  - ماشین مجازی
  - vm
  - vps
  - region
  - cserver
---

# سرور ابری پارس‌پک

با Cloud Server API می‌توانی ماشین مجازی بسازی، تنظیمات شبکه را مدیریت کنی و اطلاعات سرورها را بگیری. مستندات مرجع کامل endpointها در صفحهٔ API سرور ابری پارس‌پک است؛ اینجا مسیرهای اصلی آمده‌اند.

## ساخت ماشین مجازی

```http
POST https://my.parspack.com/cserver/api/v1/vms
Content-Type: application/json
Accept: application/json
Authorization: Bearer {YOUR_AUTH_KEY}
```

```json
{
  "name": "example-VM",
  "region": "tehran11",
  "size": "irLinuxVPS4",
  "image": "ubuntu24-cloudinit-qcow2"
}
```

| پارامتر | توضیح |
| --- | --- |
| `name` | نام ماشین مجازی |
| `region` | منطقهٔ دیتاسنتر، مثل `tehran11` |
| `size` | پلن/سایز سرور، مثل `irLinuxVPS4` |
| `image` | ایمیج سیستم‌عامل، مثل `ubuntu24-cloudinit-qcow2` |

## لیست پلن‌ها

پلن‌ها عمومی‌اند و با `GET` از مسیر عمومی می‌آیند؛ صفحه‌بندی با `page` و `per_page`:

```http
GET https://my.parspack.com/cserver/api/public/v1/vms?page=1&per_page=20
```

## نکات

- مقادیر معتبر `region` و `size` و `image` را از لیست پلن‌ها بگیر؛ حدس‌زدن نام پلن یا ایمیج معمولاً خطای اعتبارسنجی می‌دهد.
- پاسخ لیست ماشین‌ها در یک آرایه با کلید `VMs` برمی‌گردد، نه یک شیء تنها.
- عملیات مدیریت ماشین (روشن/خاموش، ریستارت و…) و جزئیات شبکه در مرجع رسمی API سرور ابری مستند شده‌اند؛ قبل از پیاده‌سازی، همان صفحه را ببین.

## منابع رسمی

- <https://docs.parspack.com/reference/api/cloud-server/>
- <https://docs.parspack.com/reference/api/instructions/>
- <https://docs.parspack.com/server/>
