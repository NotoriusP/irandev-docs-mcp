---
title: پلتفرم و دیتابیس (PaaS / DBaaS)
topic: apps-and-databases
keywords:
  - paas
  - dbaas
  - دیپلوی
  - deploy
  - دیتابیس
  - database
---

# پلتفرم (PaaS) و دیتابیس (DBaaS)

## پلتفرم (PaaS)

لیارا برنامه‌ها را بدون مدیریت سرور اجرا و مقیاس‌پذیر می‌کند. پلتفرم‌های مستندشده:

`NodeJS`، `NextJS`، `Laravel`، `PHP`، `Django`، `Flask`، `.NET`، `Static`، `React`، `Angular`، `Vue`، `Docker`، `Python`، `Go`

اگر پلتفرم مورد نظرت پشتیبانی نشود، با سرویس Docker می‌توانی هر برنامه‌ای را مستقر کنی.

API پلتفرم (پایه `https://api.liara.ir`) با Bearer token کار می‌کند و بخش‌های Apps، Deploy، Settings، Disks، Domains و Reports را پوشش می‌دهد.

## دیتابیس (DBaaS)

دیتابیس‌های مستندشده:

`MariaDB`، `MySQL`، `PostgreSQL`، `MSSQL`، `MongoDB`، `Redis`، `ElasticSearch`، `RabbitMQ`، `ClickHouse`

برای نسخه‌های قابل ارائه و نسخهٔ پیش‌فرض هر دیتابیس، از پاسخ `/v1/me` استفاده کن:

```bash
curl --request GET \
  --url https://api.liara.ir/v1/me \
  --header "Authorization: Bearer TOKEN" | jq '.databaseVersions'
```

## نکته‌ها

- دیپلوی از طریق کنسول، CLI یا Git امکان‌پذیر است؛ API برای خودکارسازی همان منابع است.
- برای اتصال برنامه به دیتابیس، لینک اتصال (connection string) را از کنسول بردار.
- همهٔ درخواست‌ها باید هدر `Authorization: Bearer <token>` داشته باشند.
