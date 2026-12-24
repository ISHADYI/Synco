# Как устроен Synco

[Конфигурация workspace](../../pnpm-workspace.yaml) включает папки первого уровня в `apps/` и `packages/`. В каждой есть свой `package.json`, `tsconfig.json` и точка входа `src/index.ts`. В корне [package.json](../../package.json) хранит общие команды и версию TypeScript.

| Имя из package.json | Точка входа | Что сюда добавлять |
| --- | --- | --- |
| `@synco/backend` | [backend](../../apps/backend/src/index.ts) | HTTP-маршруты, права доступа, серверную логику |
| `@synco/frontend` | [frontend](../../apps/frontend/src/index.ts) | Интерфейс и обращение к API |
| `@synco/telegram-bot` | [telegram-bot](../../apps/telegram-bot/src/index.ts) | Команды и обработчики Telegram |
| `@synco/core` | [core](../../packages/core/src/index.ts) | Общие типы, правила и функции без привязки к платформе |

Приложения импортируют core. У core нет зависимостей от приложений, браузера или Node.js. Общий код потенциально попадёт в браузер, поэтому храните доступ к базе и секреты в серверной части. Не импортируйте исходники соседнего приложения через относительные пути.

## Как импорт находит файл

```ts
import { hasPostText, type PostDraft } from '@synco/core'

const draft: PostDraft = { content: 'Привет!' }
console.log(hasPostText(draft))
```

1. Имя `@synco/core` задано в [манифесте библиотеки](../../packages/core/package.json). Часть `@synco` называется scope и объединяет имена пакетов. Она не задаёт путь к папке.
2. В [манифесте backend](../../apps/backend/package.json) зависимость `"@synco/core": "workspace:*"` требует локальный пакет с таким именем. При установке pnpm создаёт ссылку на него. Если пакет отсутствует, установка завершится ошибкой.
3. Поле `exports` определяет точку входа. Для проверки типов TypeScript читает исходник по условию `types`. Команда dev передаёт Node.js флаг `--conditions=development` и запускает исходный TypeScript. При обычном запуске после сборки используется `default` с путём `./dist/index.js`.
4. Тип `PostDraft` нужен только при разработке. В JavaScript остаётся импорт функции `hasPostText`. Добавляя файлы в core, экспортируйте общедоступные функции и типы из `src/index.ts`.

## TypeScript

[Общая конфигурация](../../tsconfig.base.json) включает строгую проверку и ESM с NodeNext. Backend и бот подключают типы Node.js, frontend получает типы DOM. Пока frontend запускается в Node.js, обращение к браузерным объектам вроде document потребует подключения браузерной среды.

В режиме разработки Node.js удаляет аннотации типов без проверки. Запускайте `pnpm check` отдельно. Для относительных импортов используйте расширение `.ts`, например `export { hasPostText } from './post.ts'`. При сборке TypeScript перепишет его в `.js`. Опция `erasableSyntaxOnly` помогает выявить конструкции, требующие дополнительного преобразования, например enum.
