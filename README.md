# Synco

Synco помогает готовить и планировать публикации в Telegram. В [веб-интерфейсе](apps/frontend) на Vue 3 и TypeScript можно выбрать тестовый канал, добавить текст и изображение, проверить предпросмотр и сохранить черновик. Редактор хранит данные в текущем браузере. Авторизация и отправка постов в Telegram пока не подключены.

Backend запускает локальный HTTP-сервер с маршрутом `GET /health`. Telegram-бот работает как консольный пример. Для первого запуска не нужны Docker, база данных или токены.

## Первый запуск

Установите Node.js 24.x и pnpm 10.33.0. Если pnpm отсутствует, выполните `npm install --global pnpm@10.33.0`. Дальше все команды выполняйте через pnpm из папки с `pnpm-workspace.yaml`.

```sh
node -v
pnpm -v
pnpm install --frozen-lockfile
pnpm check
pnpm dev
```

Vite выведет локальный адрес сайта, обычно [http://localhost:5173/](http://localhost:5173/). Откройте его и нажмите «Посмотреть редактор» или перейдите на [страницу новой публикации](http://localhost:5173/editor.html). Если Vite выбрал другой порт, используйте его для обеих страниц.

При стандартных настройках backend и бот выведут в терминал две строки в произвольном порядке.

```text
Backend is running on http://127.0.0.1:3000
[telegram-bot] В черновике есть текст: true
```

Чтобы проверить сервер, откройте [http://127.0.0.1:3000/health](http://127.0.0.1:3000/health). Ожидаемый ответ — `{"status":"ok","service":"backend"}`. Для остановки процессов нажмите Ctrl+C в терминале.

## Команды

| Команда | Результат |
| --- | --- |
| `pnpm dev:backend` | Запуск только backend с перезапуском при изменениях |
| `pnpm dev:frontend` | Запуск только сайта и редактора через Vite |
| `pnpm dev:bot` | Запуск примера Telegram-бота |
| `pnpm typecheck` | Проверка типов во всех четырёх пакетах без сборки |
| `pnpm test` | Запуск тестов пакетов, включая валидацию и хранение черновиков в редакторе |
| `pnpm check` | Проверка типов и тесты |
| `pnpm build` | Сборка core, затем приложений в их собственные dist |
| `pnpm --filter @synco/frontend start` | Локальный просмотр сайта после сборки |
| `pnpm --filter @synco/frontend test:ui` | После сборки core проверяет обе страницы и автономный HTML в тестовой модели DOM |
| `pnpm --filter @synco/backend start` | Однократный запуск собранного backend после сборки |

## Документация

- [Структура проекта, имена пакетов и импорты](docs/architecture/overview.md)
- [Установка и обновление библиотек, добавление пакета](docs/development.md)
- [Командная работа и подготовка Pull Request](CONTRIBUTING.md)

## Отчёт по практике
- https://docs.google.com/document/d/1SLL1jsMuXvgY21Cxe43MIFz64JdkcH3K/edit?usp=sharing&ouid=108725361148901307578&rtpof=true&sd=true
