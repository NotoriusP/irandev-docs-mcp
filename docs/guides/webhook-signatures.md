---
title: امضای وب‌هوک (Webhook Signatures)
topic: webhook-signatures
keywords:
  - وب‌هوک
  - webhook
  - امضا
  - signature
  - hmac
  - callback
---

# امضای وب‌هوک

وب‌هوک یعنی یک سرویس خارجی به آدرس تو POST می‌زند. آن آدرس عمومی است، پس هر کسی می‌تواند درخواست جعلی بفرستد؛ تنها راه اعتماد، **بررسی امضا یا توکن** است.

## روش‌های رایج در سرویس‌های ایرانی

- **امضای HMAC:** هدر امضا با کلید مخفی مشترک روی بدنهٔ خام محاسبه می‌شود (الگوی رایج: `HMAC-SHA256`).
- **توکن/هدر ثابت:** یک secret در هدر یا query string که فقط تو و سرویس می‌دانید (ضعیف‌تر، ولی رایج).
- **کلید عمومی و امضای نامتقارن:** هدر امضا با کلید خصوصی سرویس امضا شده (مثل Ed25519 در بعضی صرافی‌ها).
- **بدون امضا:** فقط باید با verify سمت سرور تأیید کنی؛ هرگز به بدنه اعتماد نکن.

## پیاده‌سازی درست

1. **بدنهٔ خام را نگه دار.** اگر JSON را پارس و دوباره serialize کنی، ترتیب کلید یا فاصله عوض می‌شود و امضا نمی‌خواند. بدنه را به‌صورت `Buffer`/`bytes` بگیر.
2. امضا را با مقایسهٔ زمان‌ثابت مقایسه کن (`crypto.timingSafeEqual`)، نه `===`.
3. اگر timestamp در امضا هست، پنجرهٔ زمانی بگذار (مثلاً ۵ دقیقه) تا replay نشود.
4. اول امضا، بعد پردازش، و idempotency روی شناسهٔ رویداد.
5. کلید مخفی را از env بخوان؛ هرگز در کد یا لاگ نگذار.

## نمونهٔ Node.js (HMAC-SHA256)

```ts
import { createHmac, timingSafeEqual } from "node:crypto";

export function verifyWebhook(rawBody: Buffer, signature: string, secret: string): boolean {
  const expected = createHmac("sha256", secret).update(rawBody).digest("hex");
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(signature.trim().toLowerCase().replace(/^sha256=/, ""), "utf8");
  return a.length === b.length && timingSafeEqual(a, b);
}
```

## نمونهٔ Python

```python
import hmac, hashlib, os

def verify_webhook(raw_body: bytes, signature: str, secret: str) -> bool:
    expected = hmac.new(secret.encode(), raw_body, hashlib.sha256).hexdigest()
    received = signature.strip().lower().removeprefix("sha256=")
    return hmac.compare_digest(expected, received)
```

## تله‌های رایج

- Express با `express.json()` بدنه را قبل از امضا تبدیل می‌کند؛ برای مسیر وب‌هوک از `express.raw({ type: "*/*" })` استفاده کن.
- هدر ممکن است پیشوند داشته باشد (`sha256=...`) یا حروف بزرگ/کوچک باشد؛ نرمال کن.
- اگر پاسخ `200` ندهی سرویس دوباره می‌فرستد؛ پردازش را idempotent بنویس (تاپیک `idempotency`).
- امضا «بررسی‌شده» به‌این‌معنا نیست که رویداد تازه است؛ timestamp را هم چک کن.
