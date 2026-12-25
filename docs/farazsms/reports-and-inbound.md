---
title: موجودی، خطوط، گزارش و پیامک دریافتی فراز اس‌ام‌اس
topic: reports-and-inbound
keywords:
  - موجودی
  - account/balance
  - lines/accessible
  - send_request
  - inbox
  - گزارش پیامک
---

# موجودی، خطوط، گزارش و پیامک دریافتی

همهٔ این متدها `GET` هستند و همان هدر `Api-Key` را می‌خواهند.

## موجودی حساب

```http
GET https://api.farazsms.com/ws/v1/account/balance
Api-Key: YOUR_API_KEY
Accept: application/json
```

```json
{
  "status": "success",
  "message": null,
  "data": {
    "balanceAmount": 5000,
    "balanceCount": 25,
    "details": [{ "count": 25, "rate": 200, "amount": 5000 }]
  }
}
```

- `balanceAmount` موجودی است.
- `balanceCount` تعداد پیامک قابل ارسال با تعرفهٔ فعلی است.
- در `details` هر ردیف `count` (تعداد)، `rate` (تعرفه) و `amount` (موجودی تومانی) دارد.
- مبالغ مالی این سرویس به **تومان** است.

## خطوط قابل استفاده

```http
GET https://api.farazsms.com/ws/v1/lines/accessible
Api-Key: YOUR_API_KEY
Accept: application/json
```

پارامترهای اختیاری query:

| پارامتر | توضیح |
| --- | --- |
| `search` | جست‌وجو روی شمارهٔ خط |
| `is_dedicated` | فقط خطوط اختصاصی |

`line_number` ارسال را از همین فهرست بردار.

## فهرست درخواست‌های ارسال

```http
GET https://api.farazsms.com/ws/v1/send_request?page=1&limit=20&status=sent
Api-Key: YOUR_API_KEY
```

فیلترها: `search`، `status` (`init`، `pending-approval`، `insufficient-balance`، `cancelled`، `rejected`، `in-queue`، `sent`)، `line_id`، `type` (`simple`، `pattern`، …)، `page` و `limit`.

خروجی صفحه‌بندی‌شده است: `current_page`، `per_page`، `total`، `last_page` و آرایهٔ `data`. هر آیتم `id`، `type`، `status`، `schedule`، `sent_text` و `line` دارد.

## جزئیات یک ارسال

```http
GET https://api.farazsms.com/ws/v1/send_request/{send_request_id}
```

شیء اصلی زیر `data.sendRequest` است و شامل `financial` با واحد تومان (`credit` کسرشده، `debit` برگشتی، `promo`) می‌شود.

## وضعیت هر گیرنده

```http
GET https://api.farazsms.com/ws/v1/send_request/{send_request_id}/items?page=1&limit=20
```

| وضعیت آیتم | معنی |
| --- | --- |
| `not-started` | هنوز شروع نشده |
| `in-queue` | در صف |
| `sent` | تحویل به مخابرات |
| `delivered` | رسیده به گوشی |
| `send-failure` | ارسال ناموفق |
| `delivery-failure` | تحویل ناموفق |
| `delivery-undetermined` | وضعیت نهایی از اپراتور نیامده |
| `system-error` | خطای سیستمی |
| `blacklist` | گیرنده پیام تبلیغاتی را بسته است |

فقط `delivered` یعنی رسیدن قطعی به گوشی؛ `sent` یعنی تحویل به مخابرات. برای `delivery-undetermined` فیلد `delivery_check_reason` علت را می‌گوید.

## پیامک‌های دریافتی

```http
GET https://api.farazsms.com/ws/v1/inbox?page=1&limit=10
Api-Key: YOUR_API_KEY
```

هر پیام شامل `from`، `to`، `text` و `recievedAt` است (املای فیلد زمان در مشخصات رسمی همین است).

## نکات

- `data.id` برگشتی از ارسال را ذخیره کن؛ گزارش‌ها با همان شناسه کار می‌کنند.
- قبل از کمپین موجودی را با `balance` چک کن؛ وضعیت `insufficient-balance` یعنی اعتبار کافی نبوده است.
- زمان ساخت گزارش‌ها معمولاً ISO-8601 است.

## منابع رسمی

- <https://docs.farazsms.com>
- <https://docs.farazsms.com/openapi.json>
