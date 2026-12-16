---
title: ارسال پیامک با IPPanel (Send SMS)
topic: send-sms
keywords:
  - ارسال پیامک
  - api/send
  - webservice
  - send_time
  - E.164
  - از سر شماره
---

# ارسال پیامک

همهٔ روش‌های ارسال از یک اندپوینت استفاده می‌کنند و فقط مقدار `sending_type` فرق می‌کند.

```http
POST https://edge.ippanel.com/v1/api/send
Authorization: YOUR_TOKEN_HERE
Content-Type: application/json
```

## ارسال معمولی (webservice)

```json
{
  "sending_type": "webservice",
  "from_number": "+983000505",
  "message": "متن پیام",
  "params": {
    "recipients": ["+989120000000", "+989350000000"]
  }
}
```

| پارامتر | نوع | الزام | توضیح |
| --- | --- | --- | --- |
| `sending_type` | string | بله | برای این حالت `webservice` |
| `from_number` | string | بله | شمارهٔ فرستنده به فرمت E.164 |
| `message` | string | بله | متن پیام |
| `params.recipients` | array | بله | شمارهٔ گیرندگان به فرمت E.164 |
| `send_time` | string | خیر | زمان ارسال به فرمت `YYYY-MM-DD HH:MM:SS` و **منطقهٔ زمانی UTC** |

## زمان‌بندی ارسال

اگر `send_time` را بدهی، پیام در آن لحظه (UTC) ارسال می‌شود:

```json
{
  "sending_type": "webservice",
  "from_number": "+983000505",
  "message": "یادآوری جلسه",
  "params": { "recipients": ["+989120000000"] },
  "send_time": "2025-03-12 21:20:02"
}
```

برای زمان تهران، ۳:۳۰ ساعت از زمان محلی کم کن تا UTC به دست بیاید (در نیمهٔ دوم سال که ساعت رسمی به ۳:۳۰+ است).

## پاسخ موفق

```json
{
  "data": { "message_outbox_ids": [1123544244] },
  "meta": { "status": true, "message": "انجام شد", "message_code": "200-1" }
}
```

`message_outbox_ids` را نگه دار؛ در گزارش‌ها با همین شناسه پیگیری می‌کنی.

## نکات

- `from_number` باید از شماره‌های تخصیص‌یافته به حساب تو باشد.
- شماره‌ها حتماً فرمت E.164 داشته باشند؛ `+989120000000` درست است، `09120000000` نه.
- `sending_type`های دیگر مثل `peer_to_peer`، `file`، `phonebook` و `votp` پارامترهای خودشان را دارند؛ مستندات معتبر را ببین.
