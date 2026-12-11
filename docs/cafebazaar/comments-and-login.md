---
title: API نظرات و «ورود با بازار» (Comments & Login)
topic: comments-and-login
keywords:
  - بازار
  - نظرات
  - comments api
  - sandoghche
  - ورود با بازار
  - oauth2
---

# API نظرات بازار

برای بررسی و پاسخ خودکار به نظرات کاربران برنامه‌ات:

- آدرس پایه: `https://sandoghche.cafebazaar.ir`
- احراز هویت: API Key در هدر (کلید و مقدارش را از مستندات پیشخان بگیر)

## مشاهدهٔ نظرات

```http
GET https://sandoghche.cafebazaar.ir/api/v0/reviews/
```

فیلترهای اختیاری: `rate_min`، `rate_max`، `is_replied` و `publish_date_after` / `publish_date_before` (ISO 8601). پاسخ صفحه‌بندی‌شده است (`next`/`previous`/`results`) و هر نظر شامل `id`، `text`، `rate` (امتیاز ۱ تا ۵)، `likes`، `app_version_code`، `publish_date` و در صورت وجود `developer_reply` است.

## پاسخ به نظر

```http
POST https://sandoghche.cafebazaar.ir/api/v0/reviews/{REVIEW_ID}/

{
  "text": "بابت انتخابتون از شما ممنونیم.",
  "email": "your@email.com"
}
```

# ورود با بازار (OAuth2)

«ورود با بازار» از پروتکل OAuth2 رسمی استفاده می‌کند؛ هم در وب و هم از طریق کتابخانهٔ اندروید (`CafeBazaarAuth`، با شیء `BazaarSignIn`) در اپ.

در وب، کاربر به این آدرس هدایت می‌شود و بعد از ورود، کد مجوز به `redirect_url` سرور تو برمی‌گردد:

```text
https://cafebazaar.ir/user/oauth?redirect_url=<REDIRECT_URL>&client_id=<CLIENT_ID>&state=<STATE>
```

با `code` در بدنهٔ `grant_type=authorization_code` توکن می‌گیری و با هدر `Authorization: Bearer <ACCESS_TOKEN>` اطلاعات کاربر را می‌خوانی؛ توکن عمر محدودی دارد. در اپ، برای هدایت کاربر به صفحهٔ ورود بازار نباید روی main thread صدا بزنی. کتابخانهٔ ورود بازار یک قابلیت «حافظهٔ درون‌برنامه‌ای» هم دارد (۱۰ کیلوبایت فضای اختصاصی برای هر کاربر روی سرور بازار)؛ جزئیاتش در داک ورود با بازار است.

## منابع رسمی

- <https://developers.cafebazaar.ir/fa/guidelines/feature/comments-api>
- <https://developers.cafebazaar.ir/fa/guidelines/feature/bazaar-login/web>
- <https://developers.cafebazaar.ir/fa/guidelines/feature/bazaar-login/in-app>
