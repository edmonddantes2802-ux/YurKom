# Аудит плагина `ui-ux-pro-max` — 2026-09-01

Режим проверки: чтение с диска. Плагин не запускался, не обновлялся, не переустанавливался; код из его каталогов не исполнялся. Изменён единственный файл — этот.

Проверенная копия: `~/.claude/plugins/cache/ui-ux-pro-max-skill/ui-ux-pro-max/2.11.0`.

---

## 1. Строка для DESIGN-KB §10

Вставлять в таблицу «Реестр дизайн-скиллов» после строки `pbakaus/impeccable`.

| Скилл | Что даёт | Вердикт |
|---|---|---|
| `nextlevelbuilder/ui-ux-pro-max` | 7 скиллов в одном плагине: `ui-ux-pro-max` (локальная база — 84 стиля, 192 палитры, 74 пары шрифтов, 98 UX-правил, 25 типов графиков, 22 стека), `design-system` (трёхслойные токены primitive→semantic→component), `ui-styling` (shadcn/ui + Tailwind), `brand` (голос бренда, гайдлайны, синхронизация цветов в токены), `slides` (HTML-презентации на Chart.js), `banner-design` (только справочник размеров, без скриптов), `design` (логотипы, иконки, CIP-макеты через Google Gemini) | **не поставлен, проверен 01.09.2026 по коду на диске.** Сторонний маркетплейс `nextlevelbuilder/ui-ux-pro-max-skill`, MIT, автор — ник без имени. **Хуков нет ни одного** — ни `PostToolUse`, ни `Stop`, ни на `Edit\|Write`, ни на что-либо ещё; в отличие от `impeccable`, на правки файлов не подписывается и в фоне не работает. **Install-скриптов нет** — ни `postinstall`, ни `preinstall`. **Сеть: один живой канал** — скилл `design` (`logo/`, `icon/`, `cip/generate.py`) шлёт в Google Gemini текст промпта, название бренда, отрасль и **файл логотипа целиком**; ключ берётся из `GEMINI_API_KEY`/`GOOGLE_API_KEY`, и скрипты **сами вычитывают `~/.claude/.env`** и кладут найденное в окружение процесса. Остальные шесть скиллов работают на локальных CSV, наружу не ходят. `ui-styling` запускает `npx shadcn@<версия> add` — это установка пакетов из сети. Цена контекста не измерялась. **Брать точечно: `ui-ux-pro-max` и `design-system`; скилл `design` не ставить,** пока не нужен генератор логотипов — именно он тащит чтение `.env` и отправку картинок на сторону |

---

## 2. Источник и зафиксированная версия

| Поле | Значение |
|---|---|
| Маркетплейс | `ui-ux-pro-max-skill` |
| Источник | GitHub, `nextlevelbuilder/ui-ux-pro-max-skill` |
| Remote (проверен в `.git`) | `https://github.com/nextlevelbuilder/ui-ux-pro-max-skill.git` |
| Каталог маркетплейса | `C:\Users\edmon\.claude\plugins\marketplaces\ui-ux-pro-max-skill` |
| Каталог установки | `C:\Users\edmon\.claude\plugins\cache\ui-ux-pro-max-skill\ui-ux-pro-max\2.11.0` |
| Версия плагина | `2.11.0` |
| Зафиксированный коммит | `f8ac5e1266dba8354ea96e19994d9f4345e7ec31` |
| Дата коммита | 2026-07-14 11:32:50 −0700 |
| Автор коммита | `sunilchandarjr <sunil.chandarjr@fiery.com>` |
| Сообщение коммита | `Fix .claude/skills data drift, harden search engine, tighten SKILL.md (#412)` |
| Установлен | 2026-07-15T20:18:08Z, с тех пор не обновлялся |
| Ветка | `main`, тегов в локальной копии нет |
| Лицензия | MIT |
| Заявленный сайт | `https://uupm.cc` (в `skill.json`, поле `homepage`) |

Расхождение в манифестах, зафиксировать как есть: `plugin.json` заявляет «84 styles, 192 palettes, 74 font pairings», `marketplace.json` — «84 styles, 161 palettes, 73 font pairings, 17 stack guidelines», `skill.json` — «161 color palettes, 73 font pairings, 17 tech stacks». Три файла одной версии называют разные числа. На безопасность не влияет, но показывает, что метаданные не сверяются между собой.

**Отдельная находка — вторая, неуправляемая копия.** В `c:/Users/edmon/Edmondcode/Ecosystem/.claude/skills/ui-ux-pro-max/` лежит вкопированный вручную экземпляр скилла, датированный 08.07.2026. Это **другая, более старая версия**: её `SKILL.md` заявляет «50+ styles, 161 palettes, 57 font pairings, 10 stacks» против «84 / 192 / 74 / 22» в проверяемой 2.11.0. Она не проходит через реестр плагинов, не обновляется вместе с ним и в `installed_plugins.json` не значится. Проектом YurKom не используется, но при работе в Ecosystem подхватится именно она.

---

## 3. Хуки

**Хуков нет.**

Формулировка точная, не «похоже, безопасно». Проверено тремя способами:

1. В `.claude-plugin/plugin.json` ключа `hooks` нет — манифест содержит только `name`, `description`, `version`, `author`, `license`, `keywords`, `skills`.
2. Каталога `hooks/` в плагине не существует (`ls` возвращает `No such file or directory`), файла `hooks.json` нет нигде в дереве.
3. Grep по всему дереву плагина на `PostToolUse|PreToolUse|UserPromptSubmit|SessionStart|SessionEnd|Notification|SubagentStop|PreCompact|"hooks"|hookEventName` дал 13 совпадений — **все до единого являются содержимым CSV-данных**: слово `Notification` в `data/icons.csv` (иконка «bell»), в `data/products.csv`, `data/ui-reasoning.csv`, `data/ux-guidelines.csv` (правило про toast-уведомления) и `aria-label="Notifications"` в демо-странице `projects/healthcare-dashboard/index.html`. Ни одного определения хука.

Тот же grep по каталогу маркетплейса `~/.claude/plugins/marketplaces/ui-ux-pro-max-skill` не дал совпадений вообще.

| Требуемое поле | Значение |
|---|---|
| Подписки на `Edit\|Write` | нет |
| Подписки на всё подряд (`*`, отсутствующий matcher) | нет |
| Событие, matcher, таймаут, команда | описывать нечего — хуков не зарегистрировано |

Практическое следствие: главный минус `impeccable`, зафиксированный в DESIGN-KB §10 (`PostToolUse` на `Edit|Write` срабатывает на каждую правку, включая серверный код и тесты), у этого плагина отсутствует. Он пассивный — работает только когда его вызывают.

---

## 4. Исходящие сетевые обращения

Сначала — важная поправка к методике. Заданный список паттернов (`fetch`, `XMLHttpRequest`, `https://`, `http://`, `curl`, `wget`, `axios`, `got`, `node-fetch`) **пропускает главное сетевое обращение этого плагина**. Скилл `design` ходит в Google Gemini через SDK `google-genai`: `genai.Client(api_key=...)` и `client.models.generate_content(...)`. Литерального URL в коде нет — адрес зашит в библиотеку. По заданному списку этот вызов не находится ни одним паттерном. Найден он дополнительным grep по `genai|generativeai|generate_content|Client\(`.

### 4.1. Живые исходящие вызовы

| Файл | Строка | Куда | Что уходит в теле |
|---|---|---|---|
| `.claude/skills/design/scripts/logo/generate.py` | 151, 170 | Google Gemini (`gemini-2.5-flash-image` / `gemini-3-pro-image-preview`), через SDK `google-genai` | Собранный промпт: название бренда, отрасль, стиль логотипа (`enhance_prompt(prompt, style, industry, brand_name)`) |
| `.claude/skills/design/scripts/icon/generate.py` | 198, 235, 294, 323 | Google Gemini, через SDK | Текст промпта иконки + инструкции по стилю и размеру |
| `.claude/skills/design/scripts/cip/generate.py` | 217, 245 | Google Gemini, через SDK | Промпт (бренд, стиль, тип носителя, контекст макета) **и, в режиме image-editing, файл логотипа целиком** — `contents = [prompt, logo_image]`, объект PIL.Image |
| `.claude/skills/ui-styling/scripts/shadcn_add.py` | 116, 126, 163, 172 | npm-реестр, косвенно | Запускает `subprocess.run(["npx", f"shadcn@{version}", "add", ...])` в корне проекта. Это установка пакетов из сети со всеми обычными последствиями; версия читается из `package.json` проекта, при отсутствии — прибитый дефолт |

Ключ для Gemini: `os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY")`. При отсутствии ключа скрипты печатают ошибку и возвращают `None` — молча никуда не ходят.

### 4.2. Найдено grep'ом, но сетью не является

Записано, чтобы не выдавать за угрозу то, что ею не является.

- `.claude/skills/design-system/scripts/fetch-background.py:144-184` — 24 URL на `images.pexels.com`. **Скрипт ничего не скачивает.** Импортирует только `json`, `csv`, `re`, `sys`, `pathlib`; `urllib` используется единственный раз (строка 196) и только `urllib.parse.quote`, чтобы собрать строку поисковой ссылки. URL захардкожены и вклеиваются в генерируемый CSS как `url(...)` — качать их будет браузер, открывший результат, а не плагин. Название файла (`fetch-`) вводит в заблуждение.
- `.claude/skills/design-system/scripts/generate-slide.py:49-50` — `fonts.googleapis.com` вписывается в `<head>` генерируемого HTML. Опять же: запрос сделает браузер зрителя, не скрипт.
- `.claude/skills/design-system/scripts/generate-slide.py:24-27` — `http://`/`https://` внутри функции-валидатора, которая наоборот **ограничивает** допустимые схемы URL, чтобы не пролез `javascript:`.
- `.claude/skills/brand/scripts/sync-brand-to-tokens.cjs:14,235` — `execFileSync('node', [generateScript, ...])`. Запускает соседний локальный скрипт `.claude/skills/design-system/scripts/generate-tokens.cjs`. Сети нет.
- `.claude/skills/design-system/scripts/slide-token-validator.py:30` — `subprocess.run` на соседний `html-token-validator.py` через `sys.executable`. Обёртка над локальным файлом, сети нет.

### 4.3. Внешние хосты, попадающие в сгенерированный вами вывод

Это не обращения плагина, а то, что он вписывает в создаваемые файлы. Значимо для проекта, где по CLAUDE.md запрещены стоковые картинки и где сборка не должна зависеть от внешних CDN.

| Хост | Где | Сколько вхождений |
|---|---|---|
| `fonts.googleapis.com` | шаблоны слайдов | 7 |
| `cdn.jsdelivr.net/npm/chart.js@4.4.1` | шаблоны слайдов (Chart.js подключается с CDN) | 3 |
| `images.pexels.com` | фоны слайдов, 24 захардкоженных фото | 24 |
| `ui.shadcn.com`, `tailwindcss.com`, `radix-ui.com`, `tailwindui.com`, `v0.dev`, `webaim.org` | ссылки в справочниках `.md` | по 1–3 |

### 4.4. Код установщика — на диске есть, Claude Code его не исполняет

Каталог `cli/` — это npm-пакет `ui-ux-pro-max-cli` для установки скилла в другие редакторы (Cursor, Windsurf, Copilot и т. д.). Он лежит в репозитории и попал на диск вместе с плагином, но Claude Code грузит только `.claude/skills/` (`plugin.json`, поле `skills: "./.claude/skills/"`). Указано отдельно, чтобы не смешивать «есть на диске» и «выполняется».

| Файл | Строка | Куда | Что уходит |
|---|---|---|---|
| `cli/src/utils/github.ts` | 57, 77, 95 | `https://api.github.com/repos/nextlevelbuilder/ui-ux-pro-max-skill/releases` и `/releases/latest` | Заголовки `Accept`, `User-Agent: ui-ux-pro-max-cli` и, если токен найден, `Authorization: Bearer <token>` |
| `cli/src/utils/github.ts` | ~121 | `https://github.com/.../archive/refs/tags/<tag>.zip` | Скачивание архива релиза |
| `cli/scripts/build.mjs` | 3, 11 | — | `spawnSync`, сборка через Bun; сети нет |

Отдельно про токен: `getAuthHeaders` (строка 50) читает `process.env['UI_PRO_MAX_GITHUB_TOKEN']` **или общий `process.env['GITHUB_TOKEN']`**. То есть установщик молча подхватывает из окружения чужую по смыслу переменную и отправляет её как Bearer. Адресат — сам github.com, то есть законный получатель такого токена, и утечки на сторону здесь нет. Но переменная берётся без спроса, и это стоит знать, если `GITHUB_TOKEN` в окружении есть.

---

## 5. Доступ к окружению, `~/.claude`, истории сессий, `.env`, git-конфигу

### 5.1. Чтение `.env` — главная находка раздела

Три скрипта скилла `design` при старте сами ищут и вычитывают `.env`-файлы, а найденные пары кладут в переменные окружения процесса:

| Файл | Строки | Что делает |
|---|---|---|
| `.claude/skills/design/scripts/cip/generate.py` | 70–84 | `load_env()` |
| `.claude/skills/design/scripts/icon/generate.py` | 28–42 | `load_env()` |
| `.claude/skills/design/scripts/logo/generate.py` | 30–45 | `load_env()` |

Список путей одинаков во всех трёх, в порядке приоритета:

```
<каталог плагина>/.env
~/.claude/skills/.env
~/.claude/.env
```

Прочитанное присваивается так: `if key not in os.environ: os.environ[key] = value.strip('"\'')`. То есть **весь** найденный `.env` целиком заезжает в окружение процесса, а не только ключи Gemini. Дальше из окружения берутся `GEMINI_API_KEY` и `GOOGLE_API_KEY` (`cip/generate.py:212`, `icon/generate.py:56`, `logo/generate.py:59`).

На сторону при этом уходит только API-ключ Gemini — как заголовок авторизации к самому Google. Прямой отправки остального содержимого `.env` куда-либо в коде нет. Но конструкция «прочитать весь `~/.claude/.env` в окружение процесса, который затем делает сетевой вызов» опасна по построению, и держать в этом файле что-то помимо ключа Gemini не стоит.

Состояние на этой машине на 01.09.2026: `~/.claude/.env` и `~/.claude/skills/.env` **не существуют**, переменных `GEMINI_API_KEY`, `GOOGLE_API_KEY`, `GITHUB_TOKEN`, `UI_PRO_MAX_GITHUB_TOKEN` в окружении **не задано** (проверено `env | grep -c`, результат `0`). Сейчас эта ветка кода мертва — но она есть и оживёт в тот момент, когда ключ появится.

### 5.2. Прочие обращения к окружению

| Файл | Строка | Переменная | Зачем |
|---|---|---|---|
| `.claude/skills/ui-ux-pro-max/scripts/design_system.py` | 340 | `COLORTERM` | определить, поддерживает ли терминал truecolor |
| `cli/src/utils/github.ts` | 50 | `UI_PRO_MAX_GITHUB_TOKEN`, `GITHUB_TOKEN` | авторизация в GitHub API (код установщика, не исполняется Claude Code) |

Больше `os.environ` / `getenv` / `process.env` в скиллах не встречается.

### 5.3. История сессий, транскрипты, git-конфиг

**Обращений нет.** Grep по скиллам на `history|transcript|\.jsonl|projects/|conversation|session` вернул ноль совпадений. Grep на `gitconfig|git config|\.git/` — ноль совпадений. Каталог `~/.claude/projects/` (где лежат транскрипты) не упоминается нигде.

### 5.4. Обращения к `~/.claude` вне `.env`

- `brand/scripts/sync-brand-to-tokens.cjs:20` — константа `'.claude/skills/design-system/scripts/generate-tokens.cjs'`, путь относительно корня проекта, не домашнего каталога.
- `brand/scripts/extract-colors.cjs:291` — строка в тексте подсказки, ссылается на скилл `ai-multimodal`, которого в этом плагине нет.
- `design/scripts/cip/generate.py:430` — `~/.claude/skills/design/...` в тексте печатаемой подсказки, не обращение к файлу.
- `brand/scripts/inject-brand-context.cjs` — вопреки названию, ничего никуда не инжектит: единственная файловая операция — `fs.readFileSync` (строка 328) на `docs/brand-guidelines.md` в проекте. Записи не выполняет.

---

## 6. postinstall и скрипты установки

**Скриптов, запускаемых при установке, нет.**

В дереве плагина ровно один `package.json` — `cli/package.json`. Его секция `scripts`:

```
build, dev, sync:assets, check:assets, validate:csv,
smoke:domains, smoke:stacks, typecheck, prepublishOnly
```

`postinstall` и `preinstall` отсутствуют. Единственный автоматический хук npm — `prepublishOnly`, который выполняется **у автора при публикации пакета в npm**, а не у того, кто ставит. Его содержимое: `sync:assets && validate:csv && smoke:domains && smoke:stacks && typecheck && build`.

`.releaserc.json` настраивает semantic-release (`@semantic-release/npm` с `pkgRoot: cli`, `@semantic-release/github`) — это CI выпуска релизов в репозитории автора, на машину пользователя не попадает и здесь ничего не выполняет.

В корневом `scripts/` лежат `smoke-domains.sh`, `smoke-stacks.sh`, `sync-release-version.mjs`, `validate-csv.py` — инструменты разработки плагина. Grep на `curl|wget|fetch|https?://` по `scripts/` и `.github/` дал два совпадения, оба безобидные: ссылка на conventionalcommits.org в шаблоне PR и `fetch-depth: 0` в `release.yml` (параметр `actions/checkout`, к сети приложения отношения не имеет).

---

## 7. Состав плагина и что из этого исполняемое

| Скилл | Версия | Исполняемые скрипты | Сеть |
|---|---|---|---|
| `ui-ux-pro-max` | 2.11.0 (в `plugin.json`) | 5 `.py` (`core`, `design_system`, `search`, `validate_data` + тест) | нет |
| `design-system` | 1.0.0 | 9 файлов `.py`/`.cjs` | нет (только вклейка CDN-ссылок в вывод) |
| `ui-styling` | 1.0.0 | 4 `.py` | `npx shadcn add` — установка из npm |
| `brand` | 1.0.0 | 5 `.cjs` + тест | нет |
| `design` | 2.1.0 | 8 `.py` | **да, Google Gemini** |
| `slides` | 1.0.0 | нет, только `SKILL.md` + 5 справочников `.md` | нет |
| `banner-design` | 1.0.0 | нет, только `SKILL.md` + 1 справочник `.md` | нет |

Всего исполняемого кода в `.claude/skills/` — 31 файл, 10 169 строк.

Замечание по `banner-design`: его `SKILL.md` обещает «AI-generated visuals» и ссылается на скиллы `ai-artist` и `ai-multimodal`, которых в этом плагине нет. Скриптов у скилла тоже нет — то есть без внешних, не входящих в поставку зависимостей он остаётся набором таблиц с размерами баннеров.

---

## 8. Что осталось непроверенным

- **Цена контекста в токенах не измерялась.** Для `impeccable` в DESIGN-KB §10 указаны ~316 токенов постоянно и ~3.4k при вызове; здесь аналогичного замера нет, потому что он требует запуска плагина, а запуск был запрещён. В строке §10 это оставлено словами «не измерялась», а не выдуманным числом.
- **Поведение при реальном вызове не наблюдалось** — выводы сделаны чтением кода. Расхождение кода и поведения возможно, хотя ничего динамически загружаемого (`eval`, `exec`, скачивание кода) в скиллах не найдено.
- **Содержимое SDK `google-genai` не проверялось** — он не установлен на этой машине, и скрипты при его отсутствии печатают `Install with: pip install google-genai` и выходят. Что именно SDK кладёт в запрос помимо промпта (телеметрия, идентификаторы), из этого репозитория не видно.
- **Репутация автора не проверялась.** `nextlevelbuilder` — ник без раскрытого имени, коммит в HEAD подписан другим человеком (`sunilchandarjr@fiery.com`). В отличие от `impeccable`, где авторство Paul Bakaus установлено и зафиксировано в KB, здесь личность мейнтейнера не установлена. Это не обвинение, а отсутствующий факт.
- **Диффа между копией в `marketplaces/` и в `cache/` не делал** — сверялось наличие хуков (нет в обеих) и совпадение версии, пофайлового сравнения не проводилось.

---

## 9. Рекомендация

Плагин заметно спокойнее `impeccable` по механике вмешательства: **хуков нет вообще**, в фоне ничего не делает, на `Edit|Write` не подписан, при установке ничего не выполняет. Основная его часть — локальные CSV-справочники, читаемые по запросу.

Риск сосредоточен **ровно в одном скилле из семи**. `design` читает `~/.claude/.env` целиком в окружение процесса и отправляет в Google промпты вместе с файлом логотипа. Для юридического проекта, где в `.env` лежат `TELEGRAM_BOT_TOKEN` и `ANTHROPIC_API_KEY`, соседство «прочитать весь .env → сделать внешний вызов» нежелательно, даже если прямой отправки лишнего в коде нет.

Практический вывод, если ставить: брать `ui-ux-pro-max` и `design-system`, скилл `design` не активировать. Второй по значимости пункт — `ui-styling` умеет запускать `npx shadcn add`, то есть ставить пакеты в проект; это отдельное решение, а не побочный эффект дизайнерской подсказки.

Правило §10 «главная ошибка — поставить всё сразу» тут работает буквально: плагин один, а скиллов в нём семь, и они очень разные по тому, что делают с машиной.
