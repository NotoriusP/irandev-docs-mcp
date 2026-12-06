---
title: مدل‌ها و ارائه‌دهندگان (Models & Providers)
topic: models-and-providers
keywords:
  - models
  - provider
  - pricing
  - مدل‌ها
  - قیمت
---

# مدل‌ها و ارائه‌دهندگان

کاتالوگ مدل‌ها و قیمت‌ها مرتب عوض می‌شود؛ پس آن‌ها را در کد هاردکد نکن و موقع اجرا از API بخوان.

## لیست مدل‌ها

| متد | مسیر | توضیح |
| --- | --- | --- |
| GET | `https://api.avalai.ir/v1/models` | لیست مدل‌ها (OpenAI format با Bearer) |
| GET | `https://api.avalai.ir/v1/models/{model_id}` | جزئیات، قیمت و rate limit |
| GET | `https://api.avalai.ir/public/models` | لیست عمومی بدون احراز هویت |

## خروجی لیست مدل (OpenAI format)

```json
{
  "object": "list",
  "data": [
    {
      "id": "MODEL_ID",
      "object": "model",
      "owned_by": "PROVIDER",
      "min_tier": 0,
      "pricing": { "input": 0, "cached_input": 0, "output": 0 },
      "mode": "chat",
      "max_tokens": 0,
      "max_input_tokens": 0,
      "max_output_tokens": 0,
      "supports_function_calling": true,
      "supports_prompt_caching": true,
      "supports_tool_choice": true
    }
  ]
}
```

## جزئیات یک مدل

`GET /v1/models/{model_id}` علاوه بر فیلدهای بالا، آبجکت `extra` را برمی‌گرداند:

- `extra.metadata`: `max_input_tokens`، `max_output_tokens`، `supports_vision`، `supports_pdf_input`، `supports_function_calling` و …
- `extra.pricing`: قیمت هر ۱ میلیون توکن به دلار: `input`، `cached_input`، `output` (و برای مدل‌های تصویر/صدا/OCR فیلدهای مخصوص).
- `extra.rate_limits`: سقف `rpm` و `tpm` به تفکیک tier و مقدار فعلی.

## providerها

`owned_by` نشان می‌دهد مدل از کدام ارائه‌دهنده است. اول‌ای‌آی مدل‌های OpenAI، Anthropic، Google، Meta، Mistral، xAI، Cohere، DeepSeek، Alibaba (Qwen)، MiniMax و … را ارائه می‌دهد؛ پشتیبانی endpointها بین مدل‌ها فرق دارد و باید برای هر مدل جداگانه بررسی شود.

## قیمت

- قیمت‌ها دلاری و به‌ازای ۱ میلیون توکن است.
- شارژ حساب و خرید بستهٔ اعتبار به تومان (IRT) انجام می‌شود.
- قیمت‌ها و مدل‌ها تغییر می‌کنند؛ قبل از تصمیم، صفحهٔ Pricing یا endpoint جزئیات مدل را ببین.
