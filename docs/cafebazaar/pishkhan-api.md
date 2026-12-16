---
title: API پیشخان بازار؛ انتشار برنامه و CI/CD (Pishkhan API)
topic: pishkhan-api
keywords:
  - بازار
  - پیشخان
  - pishkhan api
  - انتشار
  - رهانش
  - cicd
  - staged rollout
---

# API پیشخان بازار

با «API پیشخان بازار» می‌توانی بخش‌هایی از مدیریت برنامه را بدون مراجعه به پیشخان انجام بدهی؛ مهم‌ترین کاربردش انتشار پیوسته (CI/CD) است: بارگذاری و انتشار نسخهٔ جدید برنامه از خط فرمان یا پایپلاین، به‌جای آپلود دستی در پنل.

## احراز هویت

توکن مخصوص هر برنامه (هدر `CAFEBAZAAR-PISHKHAN-API-SECRET`) که از بخش «API پیشخان بازار» در پیشخان ساخته می‌شود؛ روش ساخت در تاپیک `overview` آمده است.

```http
CAFEBAZAAR-PISHKHAN-API-SECRET: YOUR_TOKEN
```

## اندپوینت‌ها

آدرس پایه:

```text
https://api.pishkhan.cafebazaar.ir/v1/apps/releases
```

| کار | متد و مسیر |
| --- | --- |
| ایجاد رهانش | `POST /releases/` |
| حذف رهانش کامیت‌نشده | `DELETE /releases/` |
| افزودن بستهٔ APK | `POST /releases/upload/` (multipart) |
| افزودن فایل AAB | `POST /releases/upload-aab/` (multipart) |
| افزودن فایل bin | `POST /releases/upload-bin/` (multipart) |
| وضعیت پردازش باندل | `GET /releases/bundle-status/` |
| ارسال درخواست بررسی | `POST /releases/commit/` |
| آخرین رهانش کامیت‌شده | `GET /releases/last-committed/` |
| آخرین رهانش کامیت‌نشده | `GET /releases/last-uncommitted/` |
| آخرین رهانش منتشرشده | `GET /releases/last-published/` |

## انتشار نسخه با curl

```bash
BASE="https://api.pishkhan.cafebazaar.ir/v1/apps/releases"
H="CAFEBAZAAR-PISHKHAN-API-SECRET: $TOKEN"

# ۱. رهانش جدید بساز
curl -X POST "$BASE/" -H "$H" -H "Content-Type: application/json" -d '{}'

# ۲. بسته را آپلود کن
curl -X POST "$BASE/upload/" -H "$H" \
  -F "architecture=all" -F "apk=@app-release.apk"

# ۳. (فقط برای AAB) فایل bin امضاشده را اضافه کن
curl -X POST "$BASE/upload-bin/" -H "$H" -F "file=@app.bin"

# ۴. تا تمام‌شدن پردازش باندل چک کن (state=D یعنی تمام)
curl -X GET "$BASE/bundle-status/" -H "$H"

# ۵. درخواست بررسی بفرست
curl -X POST "$BASE/commit/" -H "$H" -H "Content-Type: application/json" -d '{
  "changelog_fa": "چیزهای باحال جدید اضافه شد",
  "changelog_en": "cool new things added",
  "developer_note": "Fixes #1",
  "staged_rollout_percentage": 10,
  "auto_publish": true
}'
```

## همان جریان در JavaScript

```js
import { readFile } from "node:fs/promises";

const BASE = "https://api.pishkhan.cafebazaar.ir/v1/apps/releases";
const headers = { "CAFEBAZAAR-PISHKHAN-API-SECRET": process.env.BAZAAR_TOKEN };

async function publish(apkPath) {
  const created = await fetch(`${BASE}/`, { method: "POST", headers });
  if (!created.ok) throw new Error(`create failed: ${created.status}`);

  const form = new FormData();
  form.append("architecture", "all");
  form.append("apk", new Blob([await readFile(apkPath)]), "app.apk");

  const uploaded = await fetch(`${BASE}/upload/`, {
    method: "POST",
    headers,
    body: form,
  });
  if (!uploaded.ok) throw new Error(`upload failed: ${uploaded.status}`);

  const committed = await fetch(`${BASE}/commit/`, {
    method: "POST",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({
      changelog_fa: "رفع چند باگ",
      changelog_en: "Bug fixes",
      staged_rollout_percentage: 10,
      auto_publish: true,
    }),
  });
  return committed.json();
}
```

## حالت باندل (AAB)

پس از آپلود AAB و bin، مقدار `bundle.state` را دنبال کن:

| حالت | معنی |
| --- | --- |
| `U` | AAB آپلود شده و منتظر فایل bin است |
| `S` | bin آپلود شده و منتظر امضاشدن است |
| `P` | در حال پردازش و امضا |
| `D` | پردازش با موفقیت تمام شد |
| `E` | پردازش با خطا مواجه شد (جزئیات در `bundle.errors`) |

تا رسیدن به `D` حداکثر هر دقیقه یک بار `bundle-status` را صدا بزن؛ polling سریع‌تر فقط `429` می‌آورد.

## خطاهای رایج این API

پاسخ‌ها `type` و `message` دارند:

| وضعیت | `type` | علت |
| --- | --- | --- |
| `400` | `bad_request` | درخواست نامعتبر؛ مثلاً `There is not an uncommitted release.` |
| `403` | `access_forbidden` | توکن نرسیده، نامعتبر است یا برنامه مجاز نیست |
| `429` | `too_many_requests` | نرخ درخواست زیاد |

## اطلاعاتی که API برمی‌گرداند

در پاسخ رهانش (نسخهٔ منتشرشده)، فیلدهایی مثل این‌ها می‌آیند:

| فیلد | توضیح |
| --- | --- |
| `creation_date` | تاریخ ایجاد رهانش |
| `packages` | لیست بسته‌های بارگذاری‌شده با `apk_size`، `sha1_hash`، `version_code`، `version_name`، `api_level`، `target_api_level`، `upload_date` و `cpu_architectures` |
| `auto_publish` | انتشار خودکار رهانش پس از بررسی |
| `staged_rollout_percentage` | درصد رهانش تدریجی |
| `changelog_fa` / `changelog_en` | توضیحات نسخه به فارسی و انگلیسی |

## نکته‌ها

- فایل‌های پیوست بسته (expansion) با این نسخه از API قابل بارگذاری نیستند؛ آن‌ها را قبل از انتشار از بخش رهانش‌های پیشخان آپلود کن.
- رهانش تدریجی و انتشار خودکار از همان فیلدهای بالا کنترل می‌شوند؛ برای CI/CD معمولاً `auto_publish` را روشن می‌گذاری تا نسخه بعد از تأیید بازار منتشر شود.

## منابع رسمی

- <https://developers.cafebazaar.ir/fa/guidelines/feature/pishkhan-api>
- <https://developers.cafebazaar.ir/fa/guidelines/in-app-billing/api/setting-up-new>
