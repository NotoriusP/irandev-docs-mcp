---
title: معرفی و احراز هویت نشان (Overview)
topic: overview
keywords:
  - نشان
  - neshan
  - api key
  - maps
  - نقشه
---

# معرفی و احراز هویت نشان

زیرساخت هوش مکانی نشان APIهای نقشه، جستجو و مسیریابی ایرانی ارائه می‌دهد.

## آدرس پایه

```text
https://api.neshan.org
```

## دریافت کلید و احراز هویت

1. در پنل توسعه‌دهندگان ثبت‌نام کن: <https://nli.neshan.org/panel>
2. کلید API را بساز.
3. کلید را در هدر بفرست:

```http
Api-Key: <YOUR_API_KEY>
```

نام هدر دقیقاً `Api-Key` است (با خط تیره).

## نمونه

```bash
curl --location 'https://api.neshan.org/v5/reverse?lat=35.6892&lng=51.3890' \
  --header 'Api-Key: <YOUR_API_KEY>'
```

## نکته‌ها

- درخواست‌ها `GET` هستند و پاسخ JSON است.
- خطاها هم به‌صورت HTTP Status Code و بدنهٔ JSON برمی‌گردند.
- هر سرویس باید در پنل فعال/مجاز باشد؛ بعضی سرویس‌ها (مثل Search) نیاز به تیکت پشتیبانی دارند.
- صورت‌حساب پرداخت‌به‌ازای‌مصرف است.
- فهرست کامل سرویس‌ها: <https://platform.neshan.org/docs/>
