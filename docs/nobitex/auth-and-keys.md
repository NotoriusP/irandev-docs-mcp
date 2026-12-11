---
title: کلید API و امضای Ed25519 نوبیتکس (Auth & Keys)
topic: auth-and-keys
keywords:
  - نوبیتکس
  - کلید API
  - Ed25519
  - Nobitex-Key
  - Nobitex-Signature
  - Nobitex-Timestamp
  - permissions
  - READ
  - TRADE
---

# کلید API و امضای درخواست

## ساخت کلید

1. در پنل نوبیتکس: پروفایل ← خدمات API ← ایجاد کلید API (اگر احراز دوعاملی TOTP فعال نیست اول فعالش کن).
2. برای کلید نام و **سطح دسترسی** انتخاب کن، کوتاه‌ترین زمان انقضای ممکن را بگذار و در صورت نیاز IP خروجی سرورت را whitelist کن.
3. کلید عمومی و خصوصی نمایش داده می‌شود؛ خصوصی فقط یک بار نشان داده می‌شود، در جای امن نگهش دار و در مخزن/لاگ نگذارش. اگر گمش کردی کلید جدید بساز.

سطوح دسترسی رایج: `READ` (خواندن حساب، سفارش و کیف پول)، `TRADE` (ثبت/لغو سفارش)، `WITHDRAW` (برداشت)، `DEPOSIT`، `ADDRESS_BOOK`، `OTP`، `WALLET_TRANSFER` و `VIP_CREDIT`. هنگام ساخت با کاما می‌فرستی، مثل `READ,TRADE`؛ دسترسی کلید بعد از ساخت قابل تغییر نیست.

## امضای هر درخواست

سه هدر روی هر درخواست احرازشده:

| هدر | مقدار |
| --- | --- |
| `Nobitex-Key` | کلید عمومی |
| `Nobitex-Signature` | امضای Ed25519 به‌صورت URL-safe Base64 |
| `Nobitex-Timestamp` | زمان Unix برحسب ثانیه (UTC) |

متن امضا بدون جداکننده ساخته می‌شود:

```text
timestamp + METHOD + full_path + raw_body
```

- `METHOD` با حروف بزرگ؛ `full_path` مسیر کامل همراه query string و بدون دامنه؛ `raw_body` دقیقاً همان بایت‌هایی که می‌فرستی (برای GET خالی).
- فاصله‌ها، ترتیب کلیدهای JSON و newline روی امضا اثر دارند؛ رشته‌ای را امضا کن که دقیقاً به سرور می‌فرستی.
- برای هر درخواست زمان و امضای جدید بساز؛ ساعت سیستم را همگام نگه دار (اختلاف بیش از ۳۰ ثانیه رد می‌شود).

### نمونه (Python)

```python
import base64, json, time
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey

timestamp = str(int(time.time()))
method, full_path = "POST", "/market/orders/cancel-old"
body = json.dumps({"hours": 2.4}, separators=(",", ":"))

payload = f"{timestamp}{method}{full_path}{body}".encode()
private_key = Ed25519PrivateKey.from_private_bytes(
    base64.urlsafe_b64decode(PRIVATE_KEY_B64)
)
signature = base64.urlsafe_b64encode(private_key.sign(payload)).decode()
```

## منابع رسمی

- <https://apidocs.nobitex.ir/getting-started>
- <https://apidocs.nobitex.ir/api_key/api-key-guide>
