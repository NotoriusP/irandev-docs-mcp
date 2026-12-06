---
title: کدهای خطا (Error Codes)
topic: errors
keywords:
  - خطا
  - error
  - errorList
  - 100
  - 101
  - -50
---

# کدهای خطا

جدول زیر کدها را بر اساس مستندات رسمی لیست خطاها توضیح می‌دهد.

## ساختار فیلد `errors`

پاسخ‌های زرین‌پال یک فیلد `errors` دارند، اما شکل آن همیشه یکسان نیست:

- **پاسخ موفق:** معمولاً آرایهٔ خالی است: `"errors": []`.
- **پاسخ خطا:** ممکن است به صورت آبجکت برگردد: `{ "code": -50, "message": "...", "validations": ... }`. فیلد `validations` اختیاری است و جزئیات اعتبارسنجی را دارد.

```json
// پاسخ موفق
{ "data": { "code": 100, "message": "Success" }, "errors": [] }

// پاسخ خطا
{ "errors": { "code": -50, "message": "Session is not valid, amounts values is not the same." } }
```

در کد کلاینت فرض نکن `errors` همیشه آرایه است؛ اول نوع آن را بررسی کن (مثلاً با `Array.isArray(errors)`) و بعد `code` یا `message` را بخوان.

## جدول کدها

| کد | نوع | پیام انگلیسی | توضیح فارسی |
| --- | --- | --- | --- |
| `-9` | public | Validation error | خطای اعتبارسنجی: `merchant_id`، `callback_url` یا `description` وارد نشده؛ `description` بیش از ۵۰۰ کاراکتر؛ مبلغ خارج از بازهٔ مجاز؛ `referrer_id` نامعتبر |
| `-10` | public | Terminal is not valid, please check merchant_id or ip address. | IP یا `merchant_id` پذیرنده صحیح نیست. |
| `-11` | public | Terminal is not active, please contact our support team. | `merchant_id` فعال نیست. |
| `-12` | public | Too many attempts, please try again later. | تلاش بیش از حد مجاز در بازهٔ کوتاه. |
| `-13` | public | terminal limit reached. | محدودیت تراکنش درگاه؛ تکمیل مدارک لازم است. |
| `-14` | public | The callback URL domain does not match the registered terminal domain. | دامنهٔ `callback_url` با دامنهٔ ثبت‌شدهٔ درگاه مغایرت دارد. |
| `-15` | public | Terminal user is suspend : (please contact our support team). | درگاه به حالت تعلیق درآمده است. |
| `-16` | public | Terminal user level is not valid : ( please contact our support team). | سطح تأیید پذیرنده پایین‌تر از سطح نقره‌ای است. |
| `-17` | public | Terminal user level is not valid : ( please contact our support team). | محدودیت پذیرنده در سطح آبی. |
| `-18` | public | The referrer address does not match the registered domain. | امکان استفاده از درگاه اختصاصی روی این دامنه وجود ندارد. |
| `-19` | public | Terminal user transactions are banned. | ایجاد تراکنش برای این ترمینال ممکن نیست. |
| `100` | public | Success | عملیات موفق. |
| `-40` | PaymentRequest | Invalid extra params, expire_in is not valid. | پارامتر اضافی نامعتبر است؛ `expire_in` معتبر نیست. |
| `-41` | PaymentRequest | Maximum amount is 100,000,000 tomans. | حداکثر مبلغ پرداختی ۱۰۰ میلیون تومان است. |
| `-50` | PaymentVerify | Session is not valid, amounts values is not the same. | مبلغ ارسالی در `verify` با مبلغ پرداخت‌شده یکی نیست. |
| `-51` | PaymentVerify | Session is not valid, session is not active paid try. | پرداخت ناموفق بوده است. |
| `-52` | PaymentVerify | Oops!!, please contact our support team | خطای غیرمنتظره؛ با پشتیبانی تماس بگیر. |
| `-53` | PaymentVerify | Session is not this merchant_id session | پرداخت متعلق به این `merchant_id` نیست. |
| `-54` | PaymentVerify | Invalid authority. | `authority` نامعتبر است. |
| `-55` | PaymentVerify | manual payment request not found. | تراکنش مورد نظر یافت نشد. |
| `-60` | PaymentReverse | Session can not be reversed with bank. | امکان ریورس تراکنش با بانک وجود ندارد. |
| `-61` | PaymentReverse | Session is not in success status. | تراکنش موفق نیست یا قبلاً ریورس شده است. |
| `-62` | PaymentReverse | Terminal ip limit must be active. | IP درگاه تنظیم نشده است. |
| `-63` | PaymentReverse | Maximum time for reverse this session is expired. | زمان مجاز ریورس (۳۰ دقیقه) گذشته است. |
| `101` | PaymentVerify | Verified | تراکنش قبلاً تأیید شده است. |

## نکته‌ها

- `100` فقط یک‌بار در `verify` برمی‌گردد؛ در تکرار همان تراکنش `101` می‌گیری که یعنی تراکنش موفق بوده.
- `-50` رایج‌ترین خطای `verify` است: مبلغ ارسالی باید دقیقاً با مبلغ درخواست یکی باشد.
- `-54` یعنی `authority` اشتباه است یا تراکنشی با آن authority وجود ندارد.
