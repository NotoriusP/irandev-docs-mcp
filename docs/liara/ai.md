---
title: هوش مصنوعی لیارا (AI Service)
topic: ai
keywords:
  - لیارا
  - هوش مصنوعی لیارا
  - ai.liara.ir
  - llm
  - openai
  - embeddings
  - مدل زبانی
---

# هوش مصنوعی لیارا

لیارا یک سرویس AI دارد که مدل‌های چند provider (OpenAI/GPT، Gemini، Claude، Grok، DeepSeek، Llama و…) را با یک base URL و کلید واحد می‌دهد. مدل‌های قابل استفاده به پلن سرویس AI تو محدودند.

## ساخت سرویس و کلید

1. در کنسول لیارا وارد منوی **هوش مصنوعی** شو و یک پروژهٔ جدید بساز (نام و پلن انتخاب کن).
2. از منوی **هوش مصنوعی ← کلیدها** یک کلید بساز؛ سطح دسترسی کلید را روی پروژهٔ خودت بگذار.
3. کلید فقط یک‌بار نمایش داده می‌شود؛ در جای امن نگهش دار و اگر گم شد کلید جدید بساز.
4. بعد از ساخت، یک `baseUrl` با پیشوند `https://ai.liara.ir` می‌گیری، مثل:

```text
https://ai.liara.ir/api/v1/{PROJECT_ID}
```

## استفاده با SDKهای OpenAI

با همان base URL و کلید، کتابخانه‌های OpenAI کار می‌کنند. نام مدل‌ها در لیارا با پیشوند provider می‌آید، مثل `openai/gpt-4o-mini` یا `openai/text-embedding-3-small`:

```python
from openai import OpenAI

client = OpenAI(
    api_key="LIARA_AI_KEY",
    base_url="https://ai.liara.ir/api/v1/{PROJECT_ID}",
)

resp = client.chat.completions.create(
    model="openai/gpt-4o-mini",
    messages=[{"role": "user", "content": "سلام!"}],
)
```

## مدل‌ها و قابلیت‌ها

- مدل‌های متنی و استدلالی خانواده‌های مختلف، embedding (مثل `openai/text-embedding-3-small`)، و مدل‌های صوتی/تصویری در فهرست مدل‌های لیارا هستند؛ لیست کامل و نام دقیق هر مدل را در داک «مدل‌های قابل ارائه» ببین.
- این سرویس با توکن API اصلی لیارا (تاپیک `overview`) یکی نیست؛ کلید خودش را می‌خواهد.

## منابع رسمی

- <https://docs.liara.ir/ai/quick-start/>
- <https://docs.liara.ir/ai/openai/>
- <https://docs.liara.ir/ai/about/>
