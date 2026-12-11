---
title: معرفی و احراز هویت گپ‌جی‌پی‌تی (Overview)
topic: overview
keywords:
  - گپ جی پی تی
  - gapgpt
  - هوش مصنوعی
  - openai compatible
  - base url
  - api key
---

# معرفی و احراز هویت گپ‌جی‌پی‌تی

گپ‌جی‌پی‌تی دسترسی به مدل‌های زبانی مختلف (GPT، Claude، Gemini و…) را با یک API سازگار با OpenAI و پرداخت ریالی می‌دهد؛ برای توسعه‌دهندهٔ ایرانی یعنی بدون تحریم‌شکن و با یک کلید.

## آدرس پایه

```text
https://api.gapgpt.app/v1
```

## کلید API

1. در سایت گپ‌جی‌پی‌تی ثبت‌نام کن و کیف پول را شارژ کن (اعتبار اولیهٔ رایگان هم دارد).
2. کلید API را از پنل توسعه‌دهندگان بگیر.
3. در هدر بفرست:

```http
Authorization: Bearer YOUR_GAPGPT_API_KEY
Content-Type: application/json
```

کلید را فقط سمت سرور نگه دار.

## سازگاری با SDKها

چون API با فرمت OpenAI سازگار است، با کتابخانه‌های رسمی OpenAI کار می‌کند؛ فقط کافیست `base_url` را عوض کنی:

```python
from openai import OpenAI

client = OpenAI(
    api_key="YOUR_GAPGPT_API_KEY",
    base_url="https://api.gapgpt.app/v1",
)

resp = client.chat.completions.create(
    model="gpt-4o",
    messages=[{"role": "user", "content": "سلام!"}],
)
```

## قبل از کدنویسی

- نام دقیق مدل را از صفحهٔ مدل‌ها/قیمت گپ‌جی‌پی‌تی بردار؛ مدل‌هایی مثل `gpt-4o`، خانواده‌های Claude و Gemini در این API با نام‌های خودشان صدا زده می‌شوند و لیستشان با زمان عوض می‌شود.
- داشبورد گپ‌جی‌پی‌تی مصرف توکن، تعداد درخواست و هزینهٔ هر مدل را نشان می‌دهد؛ برای کنترل هزینه همان‌جا را ببین.

## منابع رسمی

- <https://gapgpt.app>
- <https://gapgpt.app/blog/api-gapgpt/1221/>
