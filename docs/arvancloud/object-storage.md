---
title: فضای ابری (Object Storage)
topic: object-storage
keywords:
  - object storage
  - s3
  - aws sdk
  - باکت
  - bucket
  - arvanstorage
---

# فضای ابری (Object Storage)

فضای ابری آروان با پروتکل S3 سازگار است و با AWS SDK یا هر کلاینت S3 کار می‌کند.

## Endpoint

نمونهٔ رسمی برای منطقهٔ تهران:

```text
https://s3.ir-thr-at1.arvanstorage.ir
```

آدرس به‌صورت virtual-hosted است؛ برای باکت `my-bucket`:

```text
Host: my-bucket.s3.ir-thr-at1.arvanstorage.ir
```

نام دقیق Endpoint و منطقهٔ باکت را از پنل فضای ابری بگیر.

## احراز هویت

برخلاف بقیهٔ محصولات آروان، S3 با کلید ماشین‌یوزر کار نمی‌کند. در پنل یک **Access Key** و **Secret Key** جداگانه برای فضای ابری بساز و با امضای AWS-style ارسال کن:

```http
Authorization: AWS {S3KEY}:{signature}
```

## نمونه‌های رسمی

دریافت یک Object:

```bash
S3KEY="Accesskey"
S3SECRET="Secretkey"
bucket='Bucketname'
file="Filename"
date=$(date +"%a, %d %b %Y %T %z")
string="GET\n\n\n$date\n/$bucket/$file"
signature=$(echo -en "${string}" | openssl sha1 -hmac "${S3SECRET}" -binary | base64)

curl -X GET \
  -H "Host: $bucket.s3.ir-thr-at1.arvanstorage.ir" \
  -H "Date: $date" \
  -H "Authorization: AWS ${S3KEY}:$signature" \
  "https://s3.ir-thr-at1.arvanstorage.ir/$file"
```

لیست Objectهای یک باکت:

```bash
string="GET\n\n\n$date\n/$bucket/"
signature=$(echo -en "${string}" | openssl sha1 -hmac "${S3SECRET}" -binary | base64)

curl -X GET \
  -H "Host: $bucket.s3.ir-thr-at1.arvanstorage.ir" \
  -H "Date: $date" \
  -H "Authorization: AWS ${S3KEY}:$signature" \
  "https://$bucket.s3.ir-thr-at1.arvanstorage.ir"
```

ساخت باکت جدید با PUT:

```bash
string="PUT\n\n\n$date\n/$bucket/"
signature=$(echo -en "${string}" | openssl sha1 -hmac "${S3SECRET}" -binary | base64)

curl -X PUT \
  -H "Host: $bucket.s3.ir-thr-at1.arvanstorage.ir" \
  -H "Date: $date" \
  -H "Authorization: AWS ${S3KEY}:$signature" \
  "https://s3.ir-thr-at1.arvanstorage.ir/"
```

## نکته‌ها

- مستندات رسمی استفاده از SDK را پیشنهاد می‌کند؛ امضای دستی فقط برای نمونه است.
- نام باکت حداقل ۳ کاراکتر انگلیسی، یکتا در کل فضای ابری آروان، بدون نقطه و کاراکترهای خاص است.
- دسترسی نمایش عمومی باکت از پنل قابل تنظیم است؛ برای داده‌های حساس خصوصی نگه دار.
