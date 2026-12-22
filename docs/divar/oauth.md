---
title: احراز باز کاربر با OAuth2 (OAuth)
topic: oauth
keywords:
  - oauth
  - oauth2
  - access token
  - refresh token
  - scope
  - state
  - redirect
---

# احراز باز کاربر با OAuth2

برای قابلیت‌هایی که نیاز به اجازهٔ کاربر دارند (مثل دریافت شماره یا ارسال پیام در چت)، کاربر را با OAuth2 دیوار هدایت کن.

## چرخهٔ کلی

1. اپ، کاربر را برای اجازه به دیوار می‌فرستد.
2. کاربر با اجازه (یا رد) به `redirect_uri` تو برمی‌گردد.
3. اپ با `code` یک access token می‌گیرد.
4. اپ توکن را در هدر `Authorization` می‌فرستد.
5. در صورت نیاز با `refresh_token` توکن را تازه می‌کند.

## گام ۱: درخواست اجازه

```
https://oauth.divar.ir/oauth2/auth?response_type=code
  &client_id=<app-slug>
  &redirect_uri=<redirect-uri>
  &scope=<scopes>
  &state=<state>
```

- `client_id`: شناسهٔ اپلیکیشن (Slug در پنل کنار).
- `redirect_uri`: آدرسی از اپ، **بدون پارامتر**، URL-encode شده، و باید با آدرس‌های مجاز ثبت‌شده در پنل کنار مطابقت داشته باشد.
- `scope`: اجازه‌ها با فاصله، مثل `USER_PHONE CONVERSATION_SEND_MESSAGE.<conversation-id>`، و URL-encode شده. برای refresh token، `offline_access` را هم اضافه کن.
- `state`: مقدار تصادفی و یکتا برای هر session تا بازگشت دروغین را تشخیص دهی.

بعضی scopeها به یک شیء خاص وابسته‌اند و شکل `SCOPE.IDENTIFIER` دارند، مثلاً `POST_ADDON_CREATE.AZTH74V2` برای آگهی با شناسهٔ `AZTH74V2`، یا `CONVERSATION_SEND_MESSAGE.62c82c02-...` برای یک مکالمه.

> اجازه‌های کاربر (scope) مستقل از دسترسی‌های کلید API هستند؛ برای هر قابلیت هم کلید با دسترسی لازم، هم اجازهٔ کاربر لازم است.

## گام ۲: بازگشت

```
https://oauth-redirect.my-app.ir?state=my-random-string&code=c87sDtaqmW...
```

`state` را با مقدار ذخیره‌شده مقایسه کن؛ نبود `code` یعنی کاربر اجازه نداده.

## گام ۳: دریافت توکن

```http
POST https://oauth.divar.ir/oauth2/token
Content-Type: application/x-www-form-urlencoded

code=<code>&client_id=<app_slug>&client_secret=<client_secret>&grant_type=authorization_code&redirect_uri=<redirect_uri>
```

پاسخ:

```json
{
  "access_token": "ory_at_...",
  "expires_in": 3600,
  "scope": "...",
  "token_type": "bearer"
}
```

## گام ۴: استفاده

```http
POST https://open-api.divar.ir/v1/open-platform/users
x-api-key: {{api_key}}
Authorization: Bearer {{access_token}}
```

مثلاً دریافت شماره‌ها: `{ "phone_numbers": ["09990000000"] }`

## گام ۵ (اختیاری): رفرش توکن

اگر `offline_access` خواسته باشی، `refresh_token` هم می‌گیری (اعتبار ۳۰ روز). درخواست:

```http
POST https://oauth.divar.ir/oauth2/token
Content-Type: application/x-www-form-urlencoded

code=<current_access_token>&client_id=<app_slug>&client_secret=<client_secret>&grant_type=refresh_token&redirect_uri=<redirect_uri>&refresh_token=<refresh_token>
```

هم access token و هم refresh token جدید می‌شوند؛ مقادیر تازه را ذخیره کن. توکن‌های قدیمی تا دو دقیقه بعد از تازه‌سازی معتبر می‌مانند؛ در صورت خطا دوباره تلاش کن.

## تله‌ها

- `redirect_uri` باید بایت‌به‌بایت با مقدار ثبت‌شده و مقدار ارسالی در دو درخواست یکی باشد.
- `state` را هرگز ثابت نکن.
- access token را در لاگ یا URL نگذار و در کلاینت عمومی ذخیره نکن.
- scopeهایی که خواسته‌ای و گرفته‌ای را قبل از استفاده از قابلیت چک کن.

## منابع رسمی

- <https://divar-ir.github.io/kenar-docs/oauth/>
