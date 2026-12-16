---
title: سفارش اسپات (Spot Orders)
topic: spot-orders
keywords:
  - ثبت سفارش
  - account/orders
  - clientOrderId
  - side
  - type
  - لغو سفارش
---

# سفارش اسپات

## ثبت سفارش

```http
POST https://api.wallex.com/v1/account/orders
x-api-key: YOUR_API_KEY
Content-Type: application/json
```

```json
{
  "client_id": "order-1001",
  "symbol": "BTCUSDT",
  "side": "BUY",
  "type": "LIMIT",
  "price": "43000",
  "quantity": "0.001",
  "stop_Price": "42000"
}
```

| فیلد | الزام | نوع | توضیح |
| --- | --- | --- | --- |
| `symbol` | بله | string | نماد جفت‌ارز مثل `BTCUSDT` |
| `side` | بله | string | سمت سفارش (`BUY` یا `SELL`) |
| `type` | بله | string | نوع سفارش (`LIMIT`، `MARKET` و مانند آن) |
| `price` | خیر | string | قیمت واحد؛ برای سفارش بازار لازم نیست |
| `quantity` | خیر | string | حجم سفارش |
| `stop_Price` | خیر | string | قیمت توقف برای سفارش‌های شرطی |
| `client_id` | خیر | string | شناسهٔ سفارش خودت برای پیگیری |

> مبالغ را **به‌صورت رشته** بفرست، نه عدد؛ همان‌طور که مستندات نمونه داده تا مشکل دقت اعشاری پیش نیاید.

### پاسخ موفق (201)

```json
{
  "message": "…",
  "result": {
    "active": true,
    "clientOrderId": "order-1001",
    "created_at": "…",
    "executedPercent": 0,
    "executedPrice": "…",
    "executedQty": "…",
    "executedSum": "…",
    "fee": "…",
    "fills": [
      {
        "fee": "…",
        "feeAsset": "USDT",
        "isBuyer": true,
        "price": "…",
        "quantity": "…",
        "sum": "…",
        "symbol": "BTCUSDT",
        "timestamp": "…"
      }
    ],
    "origQty": "0.001",
    "price": "43000",
    "side": "BUY",
    "status": "…",
    "stopPrice": "…",
    "sum": "…",
    "symbol": "BTCUSDT",
    "transactTime": 0,
    "type": "LIMIT",
    "updated_at": "…"
  },
  "success": true
}
```

`fills` بخش‌های اجراشدهٔ سفارش را نشان می‌دهد؛ `executedPercent` درصد اجرا است.

## لغو و پیگیری

| کار | نمونه |
| --- | --- |
| فهرست سفارش‌های فعال | `GET /v1/account/open-orders` |
| فهرست همهٔ سفارش‌ها | `GET /v1/account/orders` |
| جزئیات یک سفارش با `clientOrderId` | `GET /v1/account/orders/{client_id}` |
| لغو با `clientOrderId` | `DELETE /v1/account/orders` |
| لغو با شناسه در مسیر | `DELETE /v1/account/orders/{client_id}` |

## نکات

- پیش از ارسال، `price_precision` و `amount_precision` بازار را از `markets` بردار.
- سفارش‌ها باید با API-Key همان حسابی ساخته شوند که موجودی‌اش را مصرف می‌کنند.
- `client_id` را یکتا بساز؛ همین شناسه بهترین کلید برای idempotency و پیگیری است.
- خطاهای `400`، `401` و `422` جدا هستند: اولی پارامتر بد، دومی کلید، سومی اعتبارسنجی فیلد.

## منابع رسمی

- <https://developers.wallex.ir/docs/spot-create-order>
- <https://developers.wallex.ir/docs/generated/post-account-orders>
