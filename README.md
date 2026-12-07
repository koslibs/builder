# @koslibs/builder

Единый CLI для React-приложений, ESM-библиотек, Storybook и тестов.
UI собирается через Rsbuild, библиотеки — через Rslib. Оба используют Rspack.
Storybook собирается через Vite.

## Подключение

Node.js >= 24.13.0. Builder устанавливается в devDependencies:

```sh
npm install --save-dev @koslibs/builder @koslibs/configs @types/react @types/react-dom @types/node
```

`@koslibs/configs` — обязательная peer-зависимость builder с диапазоном `^3.1.0`.
Builder использует версию configs, установленную в проекте.

Builder использует TypeScript 6.0.3. Storybook 11 извлекает props и JSDoc
через серверный docgen, которому доступен API этого компилятора.

В корне проекта создаётся `koslibs-builder.ts`:

```ts
import type { KoslibsBuilderConfig } from '@koslibs/builder';

const config: KoslibsBuilderConfig = {};

export default config;
```

Конфиг загружается встроенным TypeScript-загрузчиком Node.js. Типы импортируются через
`import type`, относительные импорты указываются с расширением файла, например `./settings.ts`.
В конфиге не поддерживаются `enum`, декораторы и другие конструкции, требующие преобразования в JavaScript.

Пустой объект использует дефолты builder. Отсутствующий файл также означает дефолты.
`init` не нужен. Builder создаёт служебные настройки в `.cache/koslibs-builder`,
не перезаписывая конфиг или scripts проекта. После изменения `koslibs-builder.ts`
следует перезапустить dev/watch-процесс.

Публичный тип контролируется пакетом:

```ts
interface KoslibsBuilderConfig {
    rsbuildConfig?: RsbuildConfig;
    clientConfig?: EnvironmentConfig;
    storybookViteConfig?: UserConfig;
    port?: number;
}
```

Типы Rsbuild экспортируются из `@koslibs/builder`, поэтому для импортов типов
не нужно отдельно устанавливать `@rsbuild/core`. Неизвестные поля верхнего уровня
игнорируются при загрузке; TypeScript подсказывает только поддерживаемые поля.
Некорректные значения известных полей, например `port: "8080"`, вызывают ошибку.

```ts
import type { KoslibsBuilderConfig } from '@koslibs/builder';

const config: KoslibsBuilderConfig = {
    port: 8080,
    rsbuildConfig: {
        source: { entry: { index: './src/main.tsx' } },
    },
    clientConfig: {
        html: { title: 'GullEye' },
        output: { distPath: { root: 'dist' } },
    },
};

export default config;
```

Настройки глубоко объединяются через `mergeRsbuildConfig`: дефолты → `rsbuildConfig`
→ клиентское окружение `clientConfig`. В UI это окружение называется `client`.
`port` имеет приоритет над `rsbuildConfig.server.port`, затем используется 8080.
Занятый порт вызывает ошибку вместо незаметного переключения на другой.
`clientConfig` используется только для UI. `rsbuildConfig` используется для UI и библиотек.
Для Storybook предназначен `storybookViteConfig`; настройки Rsbuild в Vite не переносятся.

## Scripts приложения

```json
{
    "start": "koslibs-builder ui:start",
    "build": "koslibs-builder ui:build",
    "preview": "koslibs-builder ui:preview",
    "typecheck": "koslibs-builder ui:typecheck",
    "test": "koslibs-builder ui:test",
    "test:watch": "koslibs-builder ui:test:watch",
    "test:coverage": "koslibs-builder ui:test:coverage",
    "storybook:start": "koslibs-builder storybook:start",
    "storybook:build": "koslibs-builder storybook:build"
}
```

Дефолты UI:

- Entry: `src/index.tsx`, затем существующий `src/main.tsx` или `src/index.ts`.
- React Fast Refresh в dev, production-оптимизации при build.
- CSS Modules для `*.module.css`; обычный CSS также поддерживается.
- Разделение vendor-кода и динамических импортов на чанки.
- Browserslist: `last 2 versions`. Это настройка преобразования синтаксиса; builder не добавляет полифиллы всех браузерных API.
- Выход в `dist`, относительные ссылки на ресурсы `./`, HTML с контейнером `#root`.

Rsbuild предоставляет дополнительные возможности через `rsbuildConfig` и `clientConfig`.
HTML можно изменить через `clientConfig.html`; для обычного сайта абсолютный путь к ресурсам
можно задать через `clientConfig.output.assetPrefix: '/'`.

Нужен `tsconfig.json`, расширяющий `@koslibs/configs`:

```json
{
    "extends": "@koslibs/configs/tsconfig",
    "compilerOptions": {
        "types": ["@koslibs/builder/client"],
        "esModuleInterop": true,
        "jsx": "react-jsx"
    },
    "include": ["src", "koslibs-builder.ts"]
}
```

`@koslibs/builder/client` предоставляет типы CSS Modules, ресурсов и `import.meta.env`.
Для TypeScript 6 нужно явно включить `esModuleInterop`: preset из `@koslibs/configs@3.0.0`
задаёт устаревшее значение `false`.
Для кода Node.js и конфигов, использующих `process`, добавь `@types/node` и `node` в `types`.
При использовании библиотек или JSX также нужны соответствующие `@types/*`.

Для работы с `examples/ui` в этом репозитории сначала выполни `npm run build`
из корня builder, затем в папке `examples/ui`:

```sh
npm install --no-save --package-lock=false ../..
npm run typecheck
```

Это подключит локальный builder, включая `@koslibs/builder/client`, без изменения
зависимостей в package.json примера.

`ui:build` сначала проверяет весь TS-проект и возвращает ненулевой код при ошибках.
`ui:start` запускает `tsc --noEmit --watch`, показывает ошибки в терминале,
продолжает работать и повторяет проверку после исправлений. Dev-server не прекращает
работу из-за исправимой ошибки типов. Проверку типов задаёт builder.
Фоновый checker завершается вместе с dev-server; его неожиданное завершение останавливает сервер.

## Библиотеки

Scripts используют префикс `lib` для build, typecheck и всех тестовых команд:

```json
{
    "start": "koslibs-builder lib:start",
    "watch": "koslibs-builder lib:watch",
    "build": "koslibs-builder lib:build",
    "typecheck": "koslibs-builder lib:typecheck",
    "test": "koslibs-builder lib:test",
    "test:watch": "koslibs-builder lib:test:watch",
    "test:coverage": "koslibs-builder lib:test:coverage",
    "storybook:start": "koslibs-builder storybook:start",
    "storybook:build": "koslibs-builder storybook:build"
}
```

`lib:start` — алиас `storybook:start` для компонентов. Для библиотеки без UI, например
API-клиента, script `start` можно направить на `koslibs-builder lib:watch`.
`lib:watch` пересобирает исходники и декларации при изменениях, проверяет типы в фоне
и продолжает следить за файлами после исправимой ошибки типов.

Дефолты: ESM-only, структура файлов из `src` сохраняется в `dist`, генерируются `.d.ts`.
Dependencies и peerDependencies остаются внешними. Тесты, spec-файлы и stories не входят в dist.
TypeScript проверяется перед build; ошибки деклараций тоже завершают сборку с ошибкой.
Для Node.js библиотеки задай `rsbuildConfig.output.target: 'node'`.

Служебный tsconfig для деклараций расширяет корневой tsconfig, ограничивает исходники
каталогом `src` и задаёт `rootDir: src`. Для другой структуры, специальных исключений
или project references укажи собственный `rsbuildConfig.source.tsconfigPath`.
В режиме сохранения модулей `source.entry` задаётся glob-паттернами, например
`{ index: ['./src/**', '!./src/**/*.test.*', '!./src/**/*.stories.*'] }`.

В package.json библиотеки указываются `"type": "module"`, `files` и exports:

```json
{
    "type": "module",
    "files": ["dist"],
    "exports": {
        ".": { "types": "./dist/index.d.ts", "import": "./dist/index.js" },
        "./feature": { "types": "./dist/feature.d.ts", "import": "./dist/feature.js" }
    }
}
```

Builder не изменяет exports автоматически. Линтинг и форматирование остаются командами
`koslibs-lint` из configs. Сам builder компилируется через tsc для начальной загрузки CLI.

`npm run lint` запускает общую проверку ESLint и Prettier через `koslibs-lint lint`.
`npm run lint:fix` исправляет ошибки линтинга и форматирование через `koslibs-lint lint:fix`.

## Storybook

Builder управляет Vite-framework, addon-docs, Controls, автодокументацией и stories
из `src/**/*.stories.{ts,tsx,js,jsx,mjs}`. `.storybook/main.ts` не требуется и не читается:
служебный main создаётся builder. При миграции старые addons и main-настройки нужно
сверить отдельно. Для локальных decorators и parameters используется `.storybook/preview.ts`.
Файлы `public` подключаются как статические ресурсы. Выход — `storybook-static`.

В builder 4 используется Storybook 11 и его серверный docgen на основе
React Component Meta. Props и JSDoc извлекаются через TypeScript 6; старый
Vite-плагин `react-docgen-typescript` больше не подключается. Дополнительные
npm overrides для исправления его зависимостей не нужны.

Публичные типы и Docs blocks из builder соответствуют Storybook 11. Перед
обновлением проверьте свои stories, addons и обращения к story context по
[руководству миграции Storybook 11](https://storybook.js.org/docs/releases/migration-guide).
В частности, `argTypes` больше нельзя читать из story context; используйте `args`
для значений props. Автоматически собранные таблицы props и Controls нужно
проверить на компонентах своего проекта.

Блоки для собственных страниц Docs доступны через builder:

```tsx
import { Canvas, Controls, Title } from '@koslibs/builder/storybook/blocks';
```

Экспорт включает компоненты и типы `@storybook/addon-docs/blocks`. При миграции замените
импорты из `@storybook/addon-docs/blocks` на `@koslibs/builder/storybook/blocks`.
Если других прямых импортов `@storybook/addon-docs` нет, отдельную зависимость можно удалить:
builder управляет её версией и подключением addon в Storybook.

Storybook использует `port`. Перед production-сборкой запускается `tsc --noEmit`,
в dev — отдельный `tsc --noEmit --watch`. TypeScript 6 остаётся для извлечения типов
свойств компонентов в Docs/Controls.

Настройки Storybook задаются через `storybookViteConfig` в `koslibs-builder.ts`:

```ts
import type { KoslibsBuilderConfig } from '@koslibs/builder';

const config: KoslibsBuilderConfig = {
    storybookViteConfig: {
        define: { __API_URL__: JSON.stringify('https://api.example.test') },
    },
};

export default config;
```

Это типизированные настройки Vite. Корень проекта задаёт builder; локальные
`vite.config.*` не загружаются автоматически. CSS Modules и автоматический JSX runtime
поддерживаются без дополнительных настроек. Vite загружает `.env` проекта и публикует
переменные с префиксами `PUBLIC_` и `VITE_`. `rsbuildConfig`, `clientConfig` и плагины
Rspack не применяются к Storybook: определения, алиасы и другие специальные настройки
нужно перенести в соответствующие поля Vite. Неподдерживаемые поля builder-конфига,
включая `storybookConfig`, игнорируются; расширение API для addons возможно следующим шагом.

## Тесты

Builder запускает unit-тесты через Rstest: `test`, `test:watch`, `test:coverage`.
UI-тесты используют jsdom, библиотечные — Node.js. Конфигурация проекта
`rstest.config.*` имеет приоритет; иначе используется `createUnitTestConfig`
из `@koslibs/builder/testing`.

В builder 3 окружение UI-тестов изменено с Happy DOM на jsdom вслед за
`@koslibs/configs@3`. Если локальный `rstest.config.*` явно задаёт `happy-dom`,
измените его на `jsdom` и удалите ненужную прямую зависимость от `happy-dom`.
Тесты, которые используют специфичные API Happy DOM, нужно адаптировать к jsdom.

Браузерные тесты и screenshots перенесены в отдельный пакет `@koslibs/playwright`.
Установите его как прямую devDependency и используйте `koslibs-playwright test`.
Команды `*:test:e2e` / `*:test:screenshots`, экспорт `./playwright`,
`createBrowserTestConfig` и `BrowserTestKind` удалены в builder 2.
В конфигурации браузерных тестов задавайте `webServer.command` и `url`
явно; пакет браузерного тестирования не зависит от builder.

```ts
import { test, expect } from '@koslibs/builder/rstest';
import type { Meta, StoryObj } from '@koslibs/builder/storybook';
```

## Переменные окружения

В UI загружаются `.env`, `.env.local`, `.env.development` / `.env.production` и их `.local` варианты.
Публичные переменные с префиксом `PUBLIC_` встраиваются в клиентскую сборку:

```dotenv
PUBLIC_API_URL=http://localhost:8081
```

```ts
const apiUrl = import.meta.env.PUBLIC_API_URL;
```

Это значения времени сборки. В production смена адреса требует пересборки.
Для runtime-настроек нужен отдельный механизм приложения. Секреты не должны иметь
префикс `PUBLIC_`: содержимое клиентского бандла доступно пользователям.
Для переиспользуемых библиотек builder не загружает `.env` автоматически.
Поведение описано в [документации Rsbuild](https://rsbuild.rs/guide/advanced/env-vars).

## Релиз самого builder

Релиз и Git hooks управляются `@koslibs/configs`. `npm install` / `npm ci` запускают
`prepare` и устанавливают общий Lefthook preset: проверки перед commit, Commitlint
и проверку Changeset перед push.

Перед отправкой изменений создайте один Changeset для PR:

```sh
npm run changeset
git add .changeset/*.md
git commit -m "feat: describe the change"
git push
```

Для следующих изменений в том же PR обновляйте существующий Changeset.
Проверка перед push требует, чтобы файл был добавлен и закоммичен; версия пакета
до релиза остаётся прежней. Для ручной проверки используется
`npm run changeset:check -- --base origin/main --head HEAD`.

В PR общий workflow запускает проверку `Changeset required`. После merge в `main`
workflow проверяет npm-пакет и через `koslibs-release` обновляет версию и `CHANGELOG.md`,
публикует пакет и отправляет релизный commit и Git tag. Повторный запуск доступен
через `workflow_dispatch`. Общие workflows закреплены на теге configs `v3.1.0`.

В настройках GitHub сделайте `Changeset required` обязательным для merge.
Для публикации используется существующий `NPM_TOKEN` либо npm Trusted Publishing,
настроенный для репозитория `koslibs/builder` и вызывающего workflow `release.yml`.

## Структура исходников

```text
src/
  index.ts             публичные типы builder
  cli/
    index.ts           точка входа CLI
    run.ts             маршрутизация команд
    args.ts            разбор аргументов
    commands.ts        список команд
    process.ts         запуск и завершение процессов
    handlers/          UI, библиотеки, Storybook, тесты, typecheck
  configs/             загрузка, валидация, дефолты и настройки инструментов
  typings/             интерфейсы, типы и клиентские декларации
  utils/               общие функции для пакетов и shell-команд
  storybook/           публичная точка входа @koslibs/builder/storybook
  testing/             публичные точки входа testing и rstest
```

Тесты повторяют структуру модулей в `tests/cli` и `tests/configs`.
Сборка очищает `dist`, чтобы удалённые или перенесённые модули не попадали в npm-архив.

Архитектурные источники: [Rsbuild](https://rsbuild.dev/guide/faq/general),
[Rslib: сохранение структуры модулей](https://www.rslib.rs/config/lib/bundle),
[Storybook Vite](https://storybook.js.org/docs/builders/vite).
