---
title: کیف پول و واریز و برداشت (Wallet)
topic: wallet
keywords:
  - کیف پول
  - balances
  - دارایی
  - برداشت تومان
  - برداشت رمزارز
  - شبا
---

# کیف پول و واریز و برداشت

## موجودی کیف پول حساب اصلی

```http
GET https://api.wallex.com/v1/account/balances
x-api-key: YOUR_API_KEY
```

```json
{
  "result": {
    "balances": {
      "BTC": {
        "asset": "BTC",
        "faName": "بیت‌کوین",
        "value": "0.015",
        "locked": "0.002",
        "is_dust": false,
        "is_digital_gold": false
      }
    }
  },
  "message": "عملیات با موفقیت انجام شد",
  "success": true
}
```

| فیلد | توضیح |
| --- | --- |
| `asset` | نماد دارایی |
| `faName` | نام فارسی نماد |
| `value` | موجودی آزاد |
| `locked` | مقدار فریزشده هنگام برداشت یا سفارش باز |
| `is_dust` | خرد بودن دارایی |
| `is_digital_gold` | طلای دیجیتال |

> کیف پول حساب اصلی با کیف پول حساب‌های اعتبار معاملاتی جداست.

## گروه سرویس‌های کیف پول

| کار | آدرس نمونه |
| --- | --- |
| افزودن شماره شبا | `POST /v1/account/ibans` |
| فهرست شباهای ثبت‌شده | `GET /v1/account/ibans` |
| کارت‌های بانکی حساب | `GET /v1/account/card-numbers` |
| درخواست برداشت تومان | `POST /v1/account/money-withdrawal` |
| ثبت برداشت رمزارز | `POST /v1/account/crypto-withdrawal` |
| فهرست برداشت‌های رمزارز | `GET /v1/account/crypto-withdrawals` |
| آدرس کیف پول یک نماد | `GET /v1/account/wallet/{symbol}` |
| کارمزدهای حساب | `GET /v1/account/fees` |

مسیرهای دقیق و ساختار بدنه در مستندات رسمی هر صفحه آمده؛ همین نام‌ها را جست‌وجو کن.

## نکات

- پیش از برداشت، شماره شبا یا آدرس کیف پول مقصد را یک بار ثبت و تایید کن.
- `locked` را در محاسبهٔ موجودی قابل معامله کم کن: `available = value - locked`.
- برداشت تومان به شبا و برداشت رمزارز مسیرهای جدا دارند و کارمزدشان جداگانه محاسبه می‌شود.
- آدرس کیف پول مقصد را از مستند هر نماد یا داشبورد خود والکس بردار؛ آدرس ذخیره‌شده کاربر ممکن است قدیمی باشد.

## منابع رسمی

- <https://developers.wallex.ir/docs/basic-services-main-wallet>
- <https://developers.wallex.ir/docs/generated/get-account-balances>
