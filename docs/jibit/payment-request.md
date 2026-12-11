---
title: ساخت پرداخت در جیبیت (Create Purchase)
topic: payment-request
keywords:
  - جیبیت
  - ساخت پرداخت
  - purchase
  - pspSwitchingUrl
  - purchaseId
  - callbackUrl
  - clientReferenceNumber
---

# ساخت پرداخت

```http
POST https://napi.jibit.ir/ppg/v3/purchases
Authorization: Bearer ACCESS_TOKEN
Content-Type: application/json
```

| پارامتر | توضیح |
| --- | --- |
| `amount` | مبلغ به ریال |
| `currency` | واحد پول؛ در عمل ریال |
| `clientReferenceNumber` | شناسهٔ سفارش/ارجاع کاربر سمت پذیرنده (invoice id) |
| `callbackUrl` | آدرس بازگشت پرداخت |
| `description` | توضیحات |
| `wage` | کارمزد اضافه روی مبلغ (اختیاری) |
| `payerMobileNumber` | موبایل پرداخت‌کننده (اختیاری؛ برای نمایش کارت‌های ذخیره‌شده) |
| `checkPayerMobileNumber` | تطبیق موبایل با کارت پرداخت‌کننده (اختیاری) |
| `userIdentifier` | شناسهٔ کاربر سمت پذیرنده برای به‌یادسپردن کارت‌ها بین سفارش‌ها (اختیاری) |

نمونه:

```bash
curl -X POST https://napi.jibit.ir/ppg/v3/purchases \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer ACCESS_TOKEN' \
  -d '{
    "amount": 100000,
    "currency": "IRR",
    "clientReferenceNumber": "ORDER-101",
    "description": "پرداخت سفارش ۱۰۱",
    "callbackUrl": "https://yourapiurl.com/callback"
  }'
```

پاسخ موفق شامل این دو است:

- `purchaseId`: شناسهٔ خرید؛ برای verify و inquiry نگهش دار.
- `pspSwitchingUrl`: آدرس سوییچ PSP که کاربر باید به آن ریدایرکت شود.

## بازگشت از درگاه (Callback)

جیبیت اطلاعات را با `POST` فرم به `callbackUrl` برمی‌گرداند؛ فیلدهای کلیدی آن `amount`، `purchaseId` و `status` هستند. وضعیت `status=FAILED` یعنی پرداخت ناموفق است و نباید verify بزنی؛ در حالت موفق، بلافاصله verify کن (تاپیک بعدی) چون خریدی که در چند دقیقهٔ اول تأیید نشود منقضی می‌شود (حدود ۱۵ دقیقه).

## منابع رسمی

- <https://docs.jibit.ir/>
- <https://jibit.ir/internet-payment-gateway/>
