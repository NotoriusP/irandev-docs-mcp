---
title: ساخت تراکنش و شروع پرداخت وندار (Payment Request)
topic: payment-request
keywords:
  - وندار
  - ساخت تراکنش
  - send
  - token
  - factorNumber
  - callback_url
  - amount
---

# ساخت تراکنش

```http
POST https://ipg.vandar.io/api/v3/send
Content-Type: application/json
```

| پارامتر | نوع | الزام | توضیح |
| --- | --- | --- | --- |
| `api_key` | string | بله | کلید درگاه از داشبورد |
| `amount` | integer | بله | مبلغ به **ریال**، حداقل ۱۰۰۰ |
| `callback_url` | string | بله | هم‌دامنه با سایت ثبت‌شده؛ حداکثر ۲۵۵ کاراکتر |
| `mobile_number` | string | خیر | با ارسالش کاربر مستقیم به درگاه موبایلی و کارت‌های ذخیره‌شده‌اش می‌رود |
| `factorNumber` | string | خیر | شماره فاکتور/سفارش شما |
| `description` | string | خیر | حداکثر ۲۵۵ کاراکتر |
| `national_code` | string | خیر | اگر بفرستی، پرداخت فقط با کارت‌های متعلق به آن کد ملی است و باید `mobile_number` مرتبط هم ارسال شود |
| `valid_card_number` | string/array | خیر | حداکثر ۱۰ شماره کارت مجاز |
| `comment` | string | خیر | یادداشت روی تراکنش در داشبورد |
| `port` | string | خیر | انتخاب درگاه/PSP مثل `SAMAN` یا `BEHPARDAKHT` |

### نمونه درخواست

```bash
curl -X POST https://ipg.vandar.io/api/v3/send \
  -H 'Content-Type: application/json' \
  -d '{
    "api_key": "YOUR_API_KEY",
    "amount": 100000,
    "callback_url": "https://example.com/callback",
    "mobile_number": "09123456789",
    "factorNumber": "12345",
    "description": "توضیحات دلخواه"
  }'
```

### نمونه پاسخ

```json
{
  "status": 1,
  "token": "PAYMENT_TOKEN"
}
```

`status=1` یعنی موفق و `token` را برای هدایت کاربر نگه دار.

## هدایت کاربر به درگاه

```http
GET https://ipg.vandar.io/v3/{token}
```

- این آدرس **یک‌بارمصرف** است؛ صدا زدنش برای بار دوم `404` می‌دهد.
- بعد از پرداخت، کاربر به `callback_url` برمی‌گردد و دو پارامتر `token` و `payment_status` به انتهای آدرس اضافه می‌شوند. اگر `payment_status` بزرگ `OK` نبود، پرداخت را همان‌جا متوقف کن.

## منابع رسمی

- <https://docs.vandar.io/>
- <https://vandarpay.github.io/docs/ipg/#step-1>
