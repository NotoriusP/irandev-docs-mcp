---
title: اعتبارسنجی initData در سرور (Authorization)
topic: authorization
keywords:
  - initData
  - hash
  - hmac
  - sha256
  - احراز هویت
  - اعتبارسنجی
---

# اعتبارسنجی initData در سرور

`initData` یک query string است (`key=value&key=value...`) که ایتا برای برنامک امضا می‌کند. فقط نسخهٔ تأییدشده در سرور قابل اعتماد است.

## الگوریتم (طبق داک رسمی)

1. `initData` را به آرایه‌ای از جفت‌های `key=value` بشکن.
2. فیلد `hash` را جدا کن و نگه دار.
3. بقیهٔ جفت‌ها را **به ترتیب حروف الفبا** مرتب کن.
4. با `\\n` آن‌ها را به هم بچسبان (`data_check_string`).
5. کلید مخفی: `HMAC-SHA256("WebAppData", bot_token)`.
6. `HMAC-SHA256(secret_key, data_check_string)` را به hex بگیر.
7. با `hash` مقایسه کن (مقایسهٔ زمان‌ثابت).

## نمونهٔ Node.js

```ts
import { createHmac, timingSafeEqual } from "node:crypto";

export function verifyEitaaInitData(initData: string, botToken: string): boolean {
  const params = new URLSearchParams(initData);
  const hash = params.get("hash");
  if (!hash) return false;
  params.delete("hash");

  const dataCheckString = [...params.entries()]
    .map(([key, value]) => `${key}=${value}`)
    .sort()
    .join("\n");

  const secret = createHmac("sha256", "WebAppData").update(botToken).digest();
  const expected = createHmac("sha256", secret).update(dataCheckString).digest("hex");

  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(hash.toLowerCase(), "utf8");
  return a.length === b.length && timingSafeEqual(a, b);
}
```

## نمونهٔ Python

```python
import hashlib, hmac
from urllib.parse import parse_qsl

def verify_eitaa_init_data(init_data: str, bot_token: str) -> bool:
    pairs = dict(parse_qsl(init_data, keep_blank_values=True))
    received = pairs.pop("hash", "")
    data_check_string = "\n".join(f"{k}={v}" for k, v in sorted(pairs.items()))
    secret = hmac.new(b"WebAppData", bot_token.encode(), hashlib.sha256).digest()
    expected = hmac.new(secret, data_check_string.encode(), hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected, received.lower())
```

## بعد از تأیید

- `auth_date` را چک کن و دادهٔ قدیمی (مثلاً بیش از چند ساعت یا روز) را رد کن تا سرقت initData بی‌اثر شود.
- `user` را از JSON بیرون بکش و `id` را کلید کاربر خودت کن.
- برای ورود، توکن خودت بساز؛ initData را جای session نگه ندار.
- hash را با `===` مقایسه نکن؛ از مقایسهٔ زمان‌ثابت استفاده کن.

## تله‌ها

- **قبل از حذف `hash`** آن را جدا کن؛ اگر `hash` در رشتهٔ امضا بماند، همیشه رد می‌شود.
- ترتیب: حذف `hash`، بعد map کردن `key=value`ها، بعد sort.
- مقدارها ممکن است encode شده باشند (مثل `%7B...%7D` برای JSON کاربر)؛ `URLSearchParams` / `parse_qsl` را استفاده کن تا decode درست انجام شود.
- اگر proxy یا framework بدنه را بازنویسی می‌کند، `initData` اصلی را دست‌نخورده به تابع بده.

## منابع رسمی

- <https://developer.eitaa.com/docs/Develop/AuthorizationViaHash>
- <https://developer.eitaa.com/docs/Develop/ValidateHash>
