---
title: کدهای خطا و محدودیت‌ها (Errors)
topic: errors
keywords:
  - خطا
  - error
  - 401
  - 429
  - rate limit
---

# کدهای خطا و محدودیت‌ها

## کدهای مستندشده در اسپک‌های رسمی

| کد | معنی |
| --- | --- |
| `400` | Bad Request؛ ورودی نامعتبر |
| `401` | احراز هویت نشده (`Missing authentication` / `Unauthorized`) |
| `402` | Payment Required |
| `403` | Forbidden؛ دسترسی ندارید |
| `404` | Not Found |
| `409` | Conflict؛ مثلاً نام باکت تکراری |
| `413` | Payload Too Large |
| `428` | Precondition Required |
| `429` | Too Many Requests؛ سقف نرخ درخواست |
| `500` | Internal Server Error |
| `502` | Bad Gateway |
| `503` | Service Unavailable |

> این کدها از اسپک‌های OpenAPI رسمی (`github.com/liara-cloud/openapi`) جمع‌شده‌اند؛ هر endpoint فقط بخشی از آن‌ها را دارد.

## محدودیت نرخ

- مستندات لیارا می‌گوید درخواست‌ها مشمول rate limit هستند و جزئیات هر سرویس جداگانه اعلام می‌شود؛ در اسپک‌ها `429` دیده می‌شود.
- برای کاهش خطا: درخواست‌ها را batch کن، نتیجه را cache کن و برای `429`/`503` با backoff دوباره تلاش کن.

## رفع سریع

- `401`: فرمت `Authorization: Bearer <token>` و اعتبار کلید را بررسی کن.
- `403`: دسترسی کلید/تیم به منبع را چک کن.
- `409`: نام باکت یا منبع تکراری است.
