# Retrospective App

React + Vite приложение для совместных обсуждений, ретроспектив и командных досок.

**Стек:** React 19, TypeScript, Vite 8, TanStack Query, Zustand, vanilla-extract, MSW + Vitest, Playwright.

**Требования:** Node.js 22+ и pnpm (в репозитории `pnpm-lock.yaml`).

## Быстрый старт

```bash
pnpm install
cp .env.example .env   # Windows: Copy-Item .env.example .env
pnpm dev               # http://localhost:3000
```

## Скрипты

```bash
pnpm dev      # dev-сервер, порт 3000
pnpm build    # сборка в build/
pnpm preview  # предпросмотр сборки
pnpm lint     # Biome (только src/**)
pnpm test     # Vitest (в TTY — watch)
```

Разовый прогон тестов и проверка типов:

```bash
pnpm exec vitest run
pnpm exec tsc --noEmit -p .
```

E2E (нужен живой фронт на `http://localhost:3000` и `.env` с `TEST_USER_LOGIN`,
`TEST_USER_PASSWORD`, `TEST_BOARD_ID`):

```bash
pnpm exec playwright test
```

## Переменные окружения

- `VITE_BASE_URL` — база API. Пусто — запросы идут на тот же origin (`/api/...`).
- `VITE_TELEGRAM_CLIENT_ID` — `client_id` для входа через Telegram (опционально).
- `TEST_USER_LOGIN`, `TEST_USER_PASSWORD`, `TEST_BOARD_ID` — только для Playwright.

## Структура

- `src/app` — инициализация приложения, роутер, QueryClient.
- `src/pages` — страницы (Login, Register, Profile, Admin, Main, 403, 404).
- `src/widgets` — крупные блоки: Board, SideMenu, AppBar, AdminDashboard, AddSections.
- `src/shared` — UI, константы, хуки, типы, утилиты.
- `src/store` — сторы Zustand (auth, тема, тосты, шаблоны, боковое меню).
- `src/mocks` — MSW-обработчики для тестов.
- `tests` — Playwright-спеки.
