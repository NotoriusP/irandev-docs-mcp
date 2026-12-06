---
title: درخواست پرداخت (Payment Request)
topic: payment-request
keywords:
  - درخواست پرداخت
  - request
  - trackId
  - referer
  - callbackUrl
---

# درخواست پرداخت

## ثبت درخواست

```http
POST https://gateway.zibal.ir/v1/request
Content-Type: application/json
```

| پارامتر | نوع | الزام | توضیح |
| --- | --- | --- | --- |
| `merchant` | string | بله | کد درگاه؛ برای تست `zibal` |
| `amount` | integer | بله | مبلغ کل سفارش به ریال |
| `callbackUrl` | string | بله | آدرس بازگشت؛ حداکثر ۵٬۰۰۰ کاراکتر و هم‌دامنه با سایت ثبت‌شده |
| `description` | string | خیر | توضیحات سفارش |
| `orderId` | string | خیر | شناسهٔ سفارش شما |
| `mobile` | string | خیر | موبایل کاربر |
| `allowedCards` | array | خیر | لیست کارت‌های ۱۶ رقمی مجاز |
| `nationalCode` | string | خیر | کد ملی ۱۰ رقمی برای تطبیق با صاحب کارت |
| `checkMobileWithCard` | boolean | خیر | تطبیق موبایل با کارت |
| `percentMode` | integer | خیر | `1` برای تسهیم درصدی (پیش‌فرض `0`) |
| `feeMode` | integer | خیر | `0` کسر از تراکنش، `1` کسر از کیف پول |
| `multiplexingInfos` | array | خیر | اطلاعات تسهیم بین ذی‌نفعان |

### نمونه درخواست

```bash
curl -X POST https://gateway.zibal.ir/v1/request \
  -H 'Content-Type: application/json' \
  -d '{
    "merchant": "zibal",
    "amount": 160000,
    "callbackUrl": "https://yourapiurl.com/callback.php",
    "description": "Hello World!",
    "orderId": "ZBL-7799",
    "mobile": "09123456789"
  }'
```

### نمونه پاسخ

```json
{
  "trackId": 15966442233311,
  "result": 100,
  "message": "success"
}
```

`result=100` یعنی درخواست موفق است و `trackId` را برای مراحل بعد نگه دار.

## شروع پرداخت

```http
GET https://gateway.zibal.ir/start/{trackId}
```

**هدر `Referer` الزامی است** و دامنهٔ آن باید با سایت ثبت‌شدهٔ درگاه یکی باشد. در مرورگر خودکار ارسال می‌شود؛ در اپ موبایل یا بات باید دستی تنظیم شود. (نام استاندارد هدر `Referer` است، با یک `r`.)

## نکات مهم

- `callbackUrl` باید با `http` یا `https` شروع شود و دامنه‌اش با درگاه ثبت‌شده یکی باشد (کدهای `106` و `140`).
- حداقل مبلغ ۱٬۰۰۰ ریال (`105`) و سقف کلی ۴٬۰۰۰٬۰۰۰٬۰۰۰ ریال (`113`) است.
- اگر IP در پنل ثبت نشده باشد، خطای `115` می‌گیری.
