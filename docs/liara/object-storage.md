---
title: فضای ذخیره‌سازی ابری (Object Storage)
topic: object-storage
keywords:
  - object storage
  - s3
  - aws sdk
  - باکت
  - bucket
  - access key
---

# فضای ذخیره‌سازی ابری (Object Storage)

لیارا فضای ذخیره‌سازی S3-compatible ارائه می‌دهد؛ با AWS SDK و کلاینت‌های S3 کار می‌کند.

## گرفتن Endpoint و کلیدها

- **Endpoint** و **نام باکت**: کنسول → Object Storage → تنظیمات → بخش **دسترسی با SDK**.
- **Access Key / Secret Key**: بخش **کلیدها** → **ایجاد کلید**؛ دسترسی کلید به باکت‌ها را مشخص کن. Secret Key فقط یک بار نمایش داده می‌شود.

## اتصال با AWS SDK (NodeJS)

```bash
npm install @aws-sdk/client-s3
```

```js
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

const client = new S3Client({
  region: "default",
  endpoint: process.env.LIARA_ENDPOINT,
  credentials: {
    accessKeyId: process.env.LIARA_ACCESS_KEY,
    secretAccessKey: process.env.LIARA_SECRET_KEY,
  },
});

await client.send(new PutObjectCommand({
  Bucket: process.env.LIARA_BUCKET_NAME,
  Key: "objectkey",
  Body: "<Binary String>",
}));
```

## API مدیریت فضای ذخیره‌سازی

آدرس پایه: `https://storage-service.liara.ir`

احراز هویت: `Authorization: Bearer TOKEN`

| متد | مسیر | کار |
| --- | --- | --- |
| GET | `/api/v1/buckets` | لیست باکت‌ها |
| POST | `/api/v1/buckets` | ساخت باکت (`name`، `plan`، `permission`) |
| GET | `/api/v1/buckets/{bucket}` | یک باکت |
| GET | `/api/v1/keys` | لیست کلیدها |
| POST | `/api/v1/keys` | ساخت Access/Secret Key |
| GET | `/api/v1/buckets/{bucket}/objects/{prefix}` | لیست objectها |

پلن‌های مستند: `20g`، `40g`، `80g`، `160g` و دسترسی `private` یا `public`.

## نکته‌ها

- برای لیست‌کردن objectها حداکثر ۵۰ آیتم در هر صفحه برگردانده می‌شود (`number` و `page`).
- در AWS SDK برای این سرویس `region: "default"` استفاده می‌شود.
