# Bozor — маркетплейс (Next.js 15 / TypeScript)

## Запуск локально

```bash
# 1. Установить зависимости
npm install

# 2. Поднять инфраструктуру (Postgres, Redis, Meilisearch, MinIO)
docker compose up -d postgres redis meilisearch minio

# 3. Скопировать .env.example → .env и заполнить ключи (SMS/оплата опциональны для dev)
cp .env.example .env

# 4. Применить схему БД и сгенерировать Prisma Client
npm run db:generate
npm run db:migrate

# 5. Засеять демо-данные (города, категории, бренды, товары)
npm run db:seed

# 6. Настроить индексы поиска (после первого запуска Meilisearch)
npm run search:reindex

# 7. Запустить приложение
npm run dev

# 8. В отдельном терминале — воркер фоновых задач (email, синк поиска, пост-обработка заказов)
npm run worker
```

Приложение: http://localhost:3000
MinIO Console: http://localhost:9001
Meilisearch: http://localhost:7700

## Тестовые аккаунты (после `npm run db:seed`)

| Роль | Логин | Пароль |
|---|---|---|
| Продавец (TechStore.uz) | techstore@bozor.uz | Password123! |
| Продавец (FashionHub) | fashionhub@bozor.uz | Password123! |
| Покупатель | +998901112233 | вход по SMS-коду (в dev выводится в консоль воркера/сервера, если ESKIZ не сконфигурирован) |

## Тестирование

```bash
# Unit-тесты (Vitest) — чистая логика: форматирование цен, RBAC, подписи платёжных вебхуков
npm test
npm run test:watch

# E2E (Playwright) — требует запущенное приложение с засеянной БД
npm run dev          # в одном терминале
npx playwright test  # в другом
```

## Статус реализации по ТЗ


- ✅ Фаза 1: инфраструктура, схема БД, авторизация (Phone+OTP/Email/Google/Telegram), RBAC,
  платёжные клиенты (Click/Payme/Uzum Bank), Header/Footer/Mobile Nav, дизайн-система
- ✅ Фаза 2: Главная страница, Каталог, Карточка товара
- ✅ Фаза 3: Корзина, Checkout (+ webhook-обработчики оплаты), Личный кабинет покупателя
- ✅ Фаза 4: Кабинет продавца (дашборд, товары, заказы, финансы, настройки)
- ✅ Фаза 5: Админ-панель (модерация, контент, финансы платформы, аудит-лог)
- ✅ Фаза 6: Unit-тесты (Vitest), E2E-тесты (Playwright), CI/CD (GitHub Actions), sitemap/robots, деплой-документация

## Дальнейшие шаги (за рамками ТЗ, рекомендации)

- Реальный прогон `docker compose up` + `db:seed` для визуальной приёмки на живых данных
- Подключение `@sentry/nextjs` (заглушка уже в `global-error.tsx`)
- Health-check эндпоинт для балансировщика (см. `docs/deployment.md`)
- Написание тестов для отдельных Server Actions с mock Prisma Client (сейчас unit-тесты
  покрывают чистую логику — форматирование, RBAC, криптографические подписи; тестирование
  Server Actions с реальной БД — задача для отдельного integration-test набора с testcontainers)
# CloneUzum
