---
title: Chat Completions و Responses
topic: chat-and-responses
keywords:
  - chat completions
  - responses
  - streaming
  - sse
  - function calling
---

# Chat Completions و Responses

## Chat Completions

```http
POST https://api.avalai.ir/v1/chat/completions
```

حداقل بدنه:

```json
{
  "model": "MODEL_ID",
  "messages": [
    { "role": "user", "content": "Hello!" }
  ]
}
```

- پارامترهای رایج: `temperature`، `top_p`، `max_completion_tokens`، `stop`، `tools`، `tool_choice`، `response_format`، `stream`.
- پاسخ: `choices[0].message.content` و `usage` (`prompt_tokens`، `completion_tokens`، `total_tokens`).

### Streaming

با `"stream": true` پاسخ SSE می‌شود؛ هر delta در `choices[0].delta.content` است:

```js
const stream = await client.chat.completions.create({
  model: "MODEL_ID",
  messages: [{ role: "user", content: "Write a long story." }],
  stream: true,
});

for await (const chunk of stream) {
  process.stdout.write(chunk.choices[0]?.delta?.content || "");
}
```

## Responses

```http
POST https://api.avalai.ir/v1/responses
```

```json
{
  "model": "MODEL_ID",
  "input": "Tell me a bedtime story."
}
```

- متن نهایی را از `output_text` بخوان (یا آیتم‌های typed در `output` را بررسی کن).
- `instructions` برای دستور سیستمی، `max_output_tokens` برای سقف خروجی، `store: false` برای عدم ذخیره.
- حالت‌دار: `previous_response_id` همراه با `store: true`، یا ارسال دستی آیتم‌های قبلی.
- خروجی ساختاریافته: `text.format` (به‌جای `response_format`).
- ابزارها: `tools` و `tool_choice`.

### Streaming در Responses

رویدادهای typed SSE مثل `response.created`، `response.output_text.delta`، `response.function_call_arguments.delta` و `response.completed` را مدیریت کن.

## نکته‌ها

- `model` را از API مدل‌ها بگیر؛ در این مستندات شناسهٔ مدل هاردکد نشده است.
- `n` در Responses پشتیبانی نمی‌شود؛ برای چند خروجی، چند درخواست جدا بفرست.
- پارامترهای پشتیبانی‌شده بین مدل‌ها فرق دارند؛ برای هر مدل مستندات همان مدل را ببین.
