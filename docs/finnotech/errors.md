---
title: خطاها و responseCode فینوتک (Errors)
topic: errors
keywords:
  - فینوتک
  - responseCode
  - خطا
  - VALIDATION_ERROR
  - FAILED
  - scope
---

# خطاها و کدهای پاسخ فینوتک

## ساختار پاسخ

همهٔ پاسخ‌ها فیلد `responseCode` دارند. **پنج رقم آخر `00000` یعنی موفق**؛ هر مقدار دیگری خطاست. نمونه‌ها:

موفق:

```json
{
  "responseCode": "FN-FYVH-20001000000",
  "status": "DONE",
  "trackId": "trackId",
  "result": {}
}
```

ناموفق:

```json
{
  "responseCode": "FN-BRFH-40001000001",
  "status": "FAILED",
  "trackId": "trackId",
  "error": { "code": "VALIDATION_ERROR", "message": "error" }
}
```

پس روی ۵ رقم آخر `responseCode` (یا `status`) تصمیم بگیر، نه روی متن خطا.

## خطاهای رایج توکن و دسترسی

| مشکل | علت و رفع |
| --- | --- |
| اسکوپ داخل توکن نیست | اسکوپ باید از قبل روی کلاینت فعال باشد؛ اسکوپ غیرفعال در توکن صادرشده نمی‌آید. از کنسول اسکوپ را فعال و توکن تازه بگیر |
| خطای احراز هویت | هدر Basic باید دقیقاً `Base64(CLIENT_ID:CLIENT_SECRET)` باشد |
| `nid` رد می‌شود | کد ملی باید ۱۰ رقمی و متعلق به شخص فراخوانی‌کننده‌ای باشد که به کلاینت دسترسی دارد |
| توکن منقضی | با `grant_type: "refresh_token"` تمدید کن یا توکن Client Credential تازه بساز |

## نکات

- برای هر فراخوانی `trackId` یکتا بفرست تا خطاها قابل پیگیری باشند.
- اطلاعات هویتی بازگشتی (مثل صاحبان حساب) را فقط برای همان هدف کسب‌وکاری نگه دار و دسترسی به آن را محدود کن.

## منابع رسمی

- <https://docs.finnotech.ir/guide.html>
- <https://docs.finnotech.ir/>
