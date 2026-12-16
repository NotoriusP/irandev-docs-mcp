---
title: گزارش ارسال‌ها (Reports)
topic: reports
keywords:
  - گزارش
  - report/new_list
  - state_id
  - messages_outbox_id
  - pagination
---

# گزارش ارسال‌ها

## گزارش کلی ارسال‌ها

```http
POST https://edge.ippanel.com/v1/api/report/new_list
Authorization: YOUR_TOKEN_HERE
Content-Type: application/json
```

```json
{
  "page": 1,
  "limit": 10,
  "filters": {
    "number": "+98217000070",
    "state_id": "6",
    "send_from_date": "1744102007",
    "send_to_date": "1744102007"
  }
}
```

| پارامتر | نوع | الزام | توضیح |
| --- | --- | --- | --- |
| `page` | integer | خیر | شمارهٔ صفحه، پیش‌فرض ۱ |
| `limit` | integer | خیر | تعداد در هر صفحه، پیش‌فرض ۱۰ |
| `filters.username` | string | خیر | نام کاربری، با کاراکتر `*` به‌عنوان wildcard |
| `filters.number` | string | خیر | شمارهٔ فرستنده به E.164 |
| `filters.messages_outbox_id` | string | خیر | شناسهٔ خروجی همان ارسال |
| `filters.create_from_date` | string | خیر | بازهٔ ایجاد (timestamp) |
| `filters.create_to_date` | string | خیر | بازهٔ ایجاد (timestamp) |
| `filters.send_from_date` | string | خیر | بازهٔ ارسال (timestamp) |
| `filters.send_to_date` | string | خیر | بازهٔ ارسال (timestamp) |
| `filters.from_exit_count` | integer | خیر | حداقل تعداد پارت |
| `filters.to_exit_count` | integer | خیر | حداکثر تعداد پارت |
| `filters.message` | string | خیر | جست‌وجو در متن پیام |
| `filters.state_id` | string | خیر | وضعیت ارسال |

## کدهای وضعیت (`state_id`)

| کد | معنی |
| --- | --- |
| `0` | در حال ایجاد |
| `1` | ایجاد شد و در صف نظارت است |
| `2` | در حال ارسال |
| `3` | توسط سیستم نظارت رد شد |
| `4` | گیرنده‌ها نامعتبرند |
| `5` | در صف ارسال |
| `6` | با موفقیت ارسال شد |
| `7` | ارسال لغو شد |
| `8` | اعتبار کافی نیست |
| `9` | به دلیل خطای سیستمی ارسال نشد |

## پاسخ

```json
{
  "data": [
    {
      "messages_outbox_id": "12545856",
      "number": "+981000",
      "state": "finish",
      "state_id": 6,
      "type": "pattern",
      "time_send": "1745409418",
      "rcpts_count": "1",
      "exit_count": "1",
      "message": "متن پیام",
      "cost": 3990.2
    }
  ],
  "meta": {
    "current_page": 1,
    "last_page": 32282040,
    "per_page": 2,
    "total": 64564080,
    "status": true,
    "message": "انجام شد",
    "message_code": "200-1"
  }
}
```

`meta` اطلاعات صفحه‌بندی را می‌دهد: `current_page`، `last_page`، `per_page` و `total`.

## نکات

- این گزارش سطح «دستهٔ ارسال» است، نه تک‌تک گیرندگان؛ برای جزئیات هر پیام از اندپوینت‌های گزارش تفصیلی استفاده کن.
- تاریخ‌ها timestamp یونیکس هستند، نه رشته تاریخ.
- برای پیدا کردن یک ارسال خاص، `messages_outbox_id` همان پاسخ ارسال را در `filters` بگذار.
