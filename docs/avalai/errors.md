---
title: خطاها و محدودیت‌ها (Errors & Rate Limits)
topic: errors
keywords:
  - خطا
  - error
  - rate limit
  - 429
  - retry
---

# خطاها و محدودیت‌ها

## ساختار خطا

```json
{
  "error": {
    "message": "Incorrect API key provided...",
    "type": "invalid_request_error",
    "param": null,
    "code": "invalid_api_key",
    "solution": "Verify the key...",
    "request_id": "01994ea4-2038-7192-8997-3a3d05ef98d4"
  }
}
```

فیلدهای مهم: `message`، `type`، `param`، `code`، `solution` و `request_id`. برای پیگیری، `request_id` (یا هدر `avalai-request-id`) را نگه دار.

## کدهای HTTP

| کد | معنی |
| --- | --- |
| `400` | درخواست نامعتبر |
| `401` | احراز هویت نامعتبر یا ارسال نشده |
| `403` | دسترسی ندارید |
| `404` | منبع پیدا نشد |
| `409` | تعارض |
| `422` | ورودی از نظر معنایی نامعتبر |
| `429` | rate limit |
| `500` | خطای سرور |
| `502` | پاسخ نامعتبر از upstream |
| `503` | سرویس موقتاً در دسترس نیست |
| `504` | timeout |

## کدهای رایج خطا

| کد | معنی |
| --- | --- |
| `invalid_api_key` | کلید نامعتبر، منقضی یا معلق |
| `invalid_request_format` | بدنه یا پارامتر اجباری ناقص |
| `context_window_exceeded` | ورودی از پنجرهٔ context مدل بزرگ‌تر است |
| `unsupported_model` | مدل برای این endpoint پشتیبانی نمی‌شود |
| `content_policy_violation` | نقض سیاست محتوا |
| `model_access_denied` | دسترسی به مدل ندارید |
| `insufficient_tier` | سطح حساب برای این مدل کافی نیست |
| `resource_not_found` | مدل/منبع وجود ندارد |
| `rate_limit_exceeded` | سقف درخواست |
| `quota_exceeded` | سهمیه/اعتبار حساب تمام شده |
| `insufficient_quota` | اعتبار کافی نیست |
| `internal_server_error` | خطای سرور |
| `provider_server_error` | خطای provider |
| `service_unavailable` | سرویس در دسترس نیست |
| `model_overloaded` | مدل شلوغ است |

## Rate limit

- معیارها: RPM، RPD، TPM، TPD و IPM.
- هدرهای پاسخ: `x-ratelimit-limit-requests`، `x-ratelimit-remaining-requests`، `x-ratelimit-reset-requests`، و معادل‌های token.
- سطح حساب (tier) با تأیید شماره تلفن و مجموع شارژ افزایش می‌یابد.
- در `429`، هدر `Retry-After` را رعایت کن و با backoff نمایی + jitter دوباره تلاش کن.

## Retry

| وضعیت | کار |
| --- | --- |
| `429`، `500`، `502`، `503`، `504`، timeout | تلاش مجدد با backoff و سقف تعداد |
| `400`، `401`، `403`، `404`، `422` | بدون اصلاح درخواست/کلید/مدل تلاش نکن |
| قطع وسط streaming | خروجی ناقص را نگه دار و از حالت مشخص دوباره شروع کن |
