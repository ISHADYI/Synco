# Работа с пакетами

Начните с [первого запуска](../README.md). Команды ниже выполняются из корня. Список имён можно посмотреть через `pnpm -r list --depth -1`.

## Куда добавить библиотеку

Объявляйте зависимость в каждом пакете, который её импортирует напрямую. Если только core использует Zod внутри своей функции, приложениям достаточно зависимости от core. Если backend сам импортирует Zod, добавьте его и туда.

Примеры ниже меняют состав зависимостей. Выполняйте только команды, нужные для текущей задачи.

| Задача | Команда |
| --- | --- |
| Добавить Hono в backend | `pnpm --filter @synco/backend add hono` |
| Добавить Telegraf в бот | `pnpm --filter @synco/telegram-bot add telegraf` |
| Добавить Zod в два пакета | `pnpm --filter @synco/backend --filter @synco/core add zod` |
| Установить инструмент тестирования для frontend | `pnpm --filter @synco/frontend add -D vitest` |
| Добавить форматирование для всей команды | `pnpm add -Dw prettier` |
| Узнать, откуда взялась зависимость | `pnpm --filter @synco/backend why hono` |
| Посмотреть доступные обновления | `pnpm -r outdated` |
| Обновить Hono в пределах диапазона из package.json | `pnpm --filter @synco/backend update hono` |
| Удалить Hono после удаления его импортов | `pnpm --filter @synco/backend remove hono` |

Флаг `--filter` выбирает пакет по имени. Внутри `apps/backend` достаточно выполнить `pnpm add hono`. Флаг `-D` записывает инструмент в devDependencies, а `-w` выбирает корень. Библиотеки для выполнения приложения попадают в dependencies.

## Как подключить core к новому приложению

1. Создайте `apps/worker` по образцу backend со своим `src/index.ts` и конфигурацией TypeScript. Укажите уникальное имя `@synco/worker` в package.json.
2. Выполните `pnpm --filter @synco/worker add '@synco/core@workspace:*'`. Для трёх существующих приложений зависимость уже настроена.
3. Импортируйте функцию из `@synco/core`. Запустите `pnpm --filter @synco/worker dev`. Общая команда `pnpm dev` подхватит worker по пути.
4. Выполните `pnpm check` и `pnpm build`. Для сборки только worker вместе с его зависимостями используйте `pnpm --filter '@synco/worker...' run build`.

При обычных правках исходников core повторять установку не нужно. В режиме dev приложения перезапустятся. Для запуска собранных файлов повторите сборку.

## Диагностика

- Если фильтр не находит пакет, проверьте поле name и путь в pnpm-workspace.yaml.
- Если при start отсутствует dist/index.js, выполните `pnpm build` из корня, чтобы собрать и приложения, и core.
- Если установка с флагом --frozen-lockfile сообщает о несовпадении версий, проверьте изменения манифестов и lock-файла по [инструкции для команды](../CONTRIBUTING.md).
