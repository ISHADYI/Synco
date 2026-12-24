# Как устроен Synco

[Конфигурация workspace](../../pnpm-workspace.yaml) включает папки первого уровня в `apps/` и `packages/`. В каждой есть свой `package.json`, `tsconfig.json` и точка входа `src/index.ts`. В корне [package.json](../../package.json) хранит общие команды и версию TypeScript.

| Имя из package.json | Точка входа | Что сюда добавлять |
| --- | --- | --- |
| `@synco/backend` | [backend](../../apps/backend/src/index.ts) | HTTP-маршруты, права доступа, серверную логику |
| `@synco/frontend` | [Главная](../../apps/frontend/src/index.ts) и [редактор](../../apps/frontend/src/editor.ts) | Страницы и компоненты Vue, предпросмотр и локальное сохранение черновиков |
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
3. Поле `exports` определяет точку входа. Для проверки типов TypeScript читает исходник по условию `types`. В режиме разработки Vite выбирает условие `development`, а backend и бот передают Node.js флаг `--conditions=development`. При сборке сайта используется `default` с путём `./dist/index.js`, поэтому сначала собирается core.
4. Тип `PostDraft` нужен только при разработке. В JavaScript остаётся импорт функции `hasPostText`. Добавляя файлы в core, экспортируйте общедоступные функции и типы из `src/index.ts`.

## TypeScript

[Общая конфигурация](../../tsconfig.base.json) включает строгую проверку и ESM с NodeNext. Backend и бот подключают типы Node.js. Для браузера [конфигурация frontend](../../apps/frontend/tsconfig.json) подключает DOM и `vite/client`. Импорты компонентов Vue обрабатывает Vite, а типы проверяет `vue-tsc`.

Vite собирает [главную](../../apps/frontend/index.html) по пути `/` и [редактор](../../apps/frontend/editor.html) по пути `/editor.html`. В редакторе [проверка публикации](../../apps/frontend/src/publication.ts) использует `hasPostText` из core и разрешает пост без текста, если есть изображение. [Хранилище](../../apps/frontend/src/storage.ts) сохраняет черновик и тестовое расписание в IndexedDB и использует localStorage, если база недоступна.

В режиме разработки Node.js удаляет аннотации типов без проверки. Запускайте `pnpm check` отдельно. Для относительных импортов используйте расширение `.ts`, например `export { hasPostText } from './post.ts'`. При сборке TypeScript перепишет его в `.js`. Опция `erasableSyntaxOnly` помогает выявить конструкции, требующие дополнительного преобразования, например enum.
