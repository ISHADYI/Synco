# Synco

Synco — проект для управления публикациями в социальных сетях. Сейчас в репозитории три консольных примера на TypeScript. Каждый использует одну и ту же проверку текста из `@synco/core`. Веб-интерфейс, HTTP-сервер и подключение к Telegram ещё предстоит реализовать. Для первого запуска не нужны Docker, база данных или токены.

## Первый запуск

Установите Node.js 24.x и pnpm 10.33.0. Если pnpm отсутствует, выполните `npm install --global pnpm@10.33.0`. Дальше все команды выполняйте через pnpm из папки с `pnpm-workspace.yaml`.

```sh
node -v
pnpm -v
pnpm install --frozen-lockfile
pnpm check
pnpm dev
```

В терминале появятся три строки в произвольном порядке.

```text
[backend] В черновике есть текст: true
[frontend] В черновике есть текст: true
[telegram-bot] В черновике есть текст: true
```

Процессы останутся ждать изменений. Для эксперимента замените текст в [черновике backend](apps/backend/src/index.ts) на пробелы. После сохранения backend выведет `false`. Верните текст и нажмите Ctrl+C для остановки.

## Команды

| Команда | Результат |
| --- | --- |
| `pnpm dev:backend` | Запуск только backend с перезапуском при изменениях |
| `pnpm dev:frontend` | Запуск консольного примера frontend |
| `pnpm dev:bot` | Запуск примера Telegram-бота |
| `pnpm typecheck` | Проверка типов во всех четырёх пакетах без сборки |
| `pnpm test` | Запуск тестов в пакетах со скриптом test, пока только в core |
| `pnpm check` | Проверка типов и тесты |
| `pnpm build` | Сборка core, затем приложений в их собственные dist |
| `pnpm --filter @synco/backend start` | Однократный запуск собранного backend после сборки |

## Документация

- [Структура проекта, имена пакетов и импорты](docs/architecture/overview.md)
- [Установка и обновление библиотек, добавление пакета](docs/development.md)
- [Командная работа и подготовка Pull Request](CONTRIBUTING.md)

## Отчёт по практике
- https://docs.google.com/document/d/1SLL1jsMuXvgY21Cxe43MIFz64JdkcH3K/edit?usp=sharing&ouid=108725361148901307578&rtpof=true&sd=true
