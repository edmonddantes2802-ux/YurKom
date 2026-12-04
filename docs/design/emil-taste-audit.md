# Аудит `emilkowalski/skills` и `Leonxlnx/taste-skill` — 2026-09-02

Режим: чтение с диска. Плагины не устанавливались, не запускались, код из их каталогов не исполнялся. Проверенные копии — свежие клоны `--depth 1` в `/tmp/emil-audit` и `/tmp/taste-audit`.

---

## 1. Строки для DESIGN-KB §10

Заменяют существующие строки `emilkowalski/skills` и `Leonxlnx/taste-skill` в реестре дизайн-скиллов.

| Скилл | Что даёт | Вердикт |
|---|---|---|
| `emilkowalski/skills` | **12 скиллов** (в §10 записано 7 — состав вырос): `emil-design-eng`, `animate`, `animate-expo`, `animation-vocabulary`, `apple-design`, `ask-sonner`, `find-animation-opportunities`, `improve-animations`, `review-animations`, `pick-ui-library`, `prototype`, `write-swift` | **не поставлен, проверен 02.09.2026 по коду на диске.** Коммит `d23d7f8` от 21.08.2026, MIT, автор Emil Kowalski. **Самый чистый из всех проверенных: репозиторий состоит только из Markdown.** 23 файла, из них 21 `.md` плюс LICENSE и README; ни одного `.js`, `.py`, `.sh`, ни одного исполняемого бита. **Хуков нет** (проверено тремя способами). **Сети нет** — ни одного вызова, все 24 хоста в файлах суть ссылки на документацию библиотек внутри прозы. **Env, `~/.claude`, `.env`, git-конфиг, история сессий — не читаются.** **Install-скриптов нет**, `package.json` отсутствует. Вклеиваемых в вывод внешних картинок и шрифтов **нет** — единственное слово «placeholder» относится к skeleton-загрузке. **Брать можно без оговорок по безопасности**; риск только в объёме контекста, поэтому подключать точечно (`emil-design-eng`, `review-animations`), а не все 12 |
| `Leonxlnx/taste-skill` | **13 скиллов** (в §10 записано 14 — состав изменился), нужен один — `design-taste-frontend` (каталог `skills/taste-skill`). Остальные: `taste-skill-v1`, `gpt-taste`, `image-to-code`, `imagegen-frontend-web`, `imagegen-frontend-mobile`, `brandkit`, `redesign-existing-projects`, `soft-skill`, `output-skill`, `minimalist-ui`, `industrial-brutalist-ui`, `stitch-design-taste` | **не поставлен, проверен 02.09.2026 по коду на диске.** Коммит `ccbc156` от 24.08.2026, MIT, `plugin.json` версия `1.0.0`, автор Leon Lin. **Хуков нет** (проверено тремя способами). **Своей сети у плагина нет:** четыре `scripts/*.mjs` импортируют только `fs`, `path`, `sharp` и обрабатывают картинки README; `skill.sh` — таблица путей и `echo`. **Env, `~/.claude`, `.env`, git-конфиг, история — не читаются. Install-скриптов нет**, `package.json` отсутствует. **Но два следа тянутся в чужой вывод:** скиллы в 8 местах предписывают вставлять в генерируемый код `https://picsum.photos/seed/...` (и `https://cdn.simpleicons.org/...` для иконок) — это внешние запросы **со страниц, которые вы сделаете**, а не из плагина; и в 12 местах предписывают `npm install <дизайн-система>` в проект. **Для YurKom `picsum.photos` прямо противоречит правилу «НОЛЬ стоковых картинок» и нулю внешних запросов в baseline** — при подключении вырезать эти инструкции или держать скилл выключенным на этом проекте. В README — партнёрская ссылка с `track_id`/`aff` на платного провайдера моделей: на код не влияет, но объясняет интерес автора |

---

## 2. Источник, версия, коммит, лицензия

| | `emilkowalski/skills` | `Leonxlnx/taste-skill` |
|---|---|---|
| Каталог проверки | `/tmp/emil-audit` | `/tmp/taste-audit` |
| Remote | `https://github.com/emilkowalski/skills` | `https://github.com/Leonxlnx/taste-skill` |
| Коммит | `d23d7f88a2e21c9e4b1418c7abe420f5c1052ba7` | `ccbc15639c97057cbfcf32ecebc38ef716e4bb37` |
| Дата коммита | 2026-08-21 11:32:32 +0200 | 2026-08-24 23:23:56 +0800 |
| Автор | Emil Kowalski | Leon Lin `<lexn.lin8@gmail.com>` |
| Сообщение | `Update README.md` | `docs: refine Kimi feature and sponsor layout (#102)` |
| Лицензия | MIT, «Copyright (c) 2026 Emil Kowalski» | MIT, «Copyright (c) 2026 Leonxlnx» |
| Версия | **не объявлена.** Ни `plugin.json`, ни `package.json`, ни тега — версии у репозитория нет как сущности | `1.0.0` в `.claude-plugin/plugin.json` и в `marketplace.json` |
| Манифест плагина | **отсутствует** — это набор скиллов, не плагин-маркетплейс | `.claude-plugin/plugin.json` + `.claude-plugin/marketplace.json` |
| Файлов (без `.git`) | 23 | 64 |
| Из них исполняемых | **0** | 5 (`scripts/*.mjs` ×4, `skill.sh`) |

Расхождение с KB: `CHANGELOG.md` у taste-skill описывает «v2 (experimental) — the new default for `taste-skill`», тогда как `plugin.json` заявляет `1.0.0`. Два источника версии не сходятся; фиксирую как есть, не выбирая.

---

## 3. Хуки

**У обоих — хуков нет.** Формулировка точная, не «похоже, безопасно». Проверено тремя способами, как требовалось.

| Способ | `emilkowalski/skills` | `Leonxlnx/taste-skill` |
|---|---|---|
| **[1]** ключ `hooks` в `plugin.json` | `plugin.json` отсутствует — ключа нет | файл есть, вхождений `"hooks"` — **0** |
| **[2]** каталог `hooks/`, `hooks.json`, `*.hook.*` | не найдено | не найдено |
| **[3]** grep по именам событий | **3 совпадения, все — проза документации** | **0 совпадений** |

Расшифровка трёх совпадений у emil (ни одно не является определением хука):

- `skills/animate-expo/SKILL.md:172` — `Haptics.notificationAsync(NotificationFeedbackType.Success / Error)`, рецепт тактильной отдачи в Expo;
- `skills/ask-sonner/API.md:51` — `containerAriaLabel` со значением по умолчанию `'Notifications'`, таблица API библиотеки Sonner;
- `skills/write-swift/SKILL.md:326` — `NotificationCenter`, таблица устаревших приёмов Swift.

| Требуемое поле | `emilkowalski/skills` | `Leonxlnx/taste-skill` |
|---|---|---|
| Подписки на `Edit\|Write` | **нет** | **нет** |
| Подписки на всё подряд (`*`, пустой matcher) | **нет** | **нет** |
| Событие / matcher / таймаут / команда | описывать нечего — хуков не зарегистрировано | описывать нечего — хуков не зарегистрировано |

Практическое следствие: главный минус `impeccable`, зафиксированный в §10 (`PostToolUse` на `Edit|Write` срабатывает на каждую правку, включая серверный код и тесты), отсутствует у обоих. Оба плагина пассивны — работают только когда их вызывают.

---

## 4. Сеть

### 4.1. Исходящие вызовы из кода

**Нет ни одного, в обоих репозиториях.**

Grep по полному списку — `fetch(`, `XMLHttpRequest`, `axios`, `node-fetch`, `got`, `curl`, `wget`, `https?://`, `requests.`, `httpx`, `urllib`, `openai`, `anthropic`, `genai`, `generate_content`, `boto3`, плюс `child_process`, `execSync`, `spawnSync`, `subprocess` — по файлам `*.mjs *.js *.ts *.cjs *.sh *.py`:

| Репозиторий | Совпадений |
|---|---|
| `emilkowalski/skills` | **0** (исполняемых файлов нет вообще) |
| `Leonxlnx/taste-skill` | **0** |

Нулевой результат у taste-skill перепроверен чтением всех пяти исполняемых файлов, а не только grep'ом:

| Файл | Строк | Импорты | Что делает |
|---|---|---|---|
| `scripts/build-emil-sponsor-row.mjs` | 41 | `fs`, `path`, `sharp` | собирает строку спонсоров для README |
| `scripts/convert-readme-assets-webp.mjs` | 142 | `fs`, `path`, `sharp` | конвертирует ассеты README в WebP |
| `scripts/process-readme-buttons.mjs` | 108 | `fs`, `path`, `sharp` | нарезает кнопки README |
| `scripts/process-sponsor-badge.mjs` | 83 | `fs`, `path`, `sharp` | обрабатывает бейдж спонсора |
| `skill.sh` | 25 | — | ассоциативный массив «имя скилла → путь к SKILL.md», `echo` пути |

Ни одного сетевого вызова, ни одного порождения процесса, ни одного чтения окружения. Это скрипты сопровождения самого репозитория, к работе скилла отношения не имеющие; вдобавок `sharp` — внешняя зависимость, а `package.json` в репозитории нет, то есть без ручной установки эти скрипты вообще не запускаются.

### 4.2. Зависимости

`package.json`, `package-lock.json`, `requirements.txt`, `pyproject.toml`, `Pipfile`, `poetry.lock` — **не найдены ни в одном из двух репозиториев** (`find`, 0 файлов). Разбирать список зависимостей целиком, как требовалось, не из чего: объявленных зависимостей нет. Единственная фактическая зависимость — `sharp`, импортируемый в четырёх скриптах README и нигде не объявленный.

### 4.3. Находки, которые сетью НЕ являются

Разделено намеренно, чтобы не выдавать ссылки в прозе за вызовы.

**`emilkowalski/skills` — 24 хоста, все до одного суть ссылки на документацию внутри текста.** Примеры из `skills/pick-ui-library/SKILL.md:24-28`: `base-ui.com`, `cmdk.paco.me`, `sonner.emilkowal.ski`, `input-otp.rodz.dev`, `github.com/pmndrs/leva`. Это таблица «задача → библиотека» для человека. Инструкций вклеивать внешние картинки, шрифты или CDN в генерируемый код **нет**: grep по `picsum|unsplash|placeholder.co|cdn.|fonts.googleapis|fonts.gstatic|placehold` дал **1** совпадение, и это слово «placeholder» в определении skeleton-загрузки (`skills/animation-vocabulary/SKILL.md:151`).

**`Leonxlnx/taste-skill` — 41 хост.** Делятся на три группы:

*(а) Ссылки на документацию в прозе* — `developer.mozilla.org`, `developer.apple.com`, `m3.material.io`, `carbondesignsystem.com`, `atlassian.design`, `design-system.service.gov.uk`, `designsystem.digital.gov`, `primer.style`, `polaris-react.shopify.com`, `fluent2.microsoft.design`, `ui.shadcn.com`, `tailwindcss.com`, `radix-ui.com`, `drafts.csswg.org` и др. Сетью не являются.

*(б) Картинки README и бейджи* — `api.star-history.com` (3), `gcdn.moonshot.cn`, `kimi-file.moonshot.cn` (2), `img.ly`, `reactbits.dev`, `vercel.com`, `sent.dm`, `interfaces.dev`, `animations.dev`. Загружаются, когда репозиторий смотрят на GitHub. К работе скилла отношения не имеют. Отдельно: `https://platform.kimi.ai?track_id=track-20f0d64bcaba419bb425a3e8c306f65d&aff=taste-skill` (README, 2 вхождения) — **партнёрская ссылка с меткой отслеживания и affiliate-параметром** на платного провайдера моделей, с обещанием «10% bonus API credits». На код не влияет; фиксируется как факт о мотивации автора, а не как уязвимость.

*(в) — главное — URL, которые скилл предписывает вклеить в ВАШ вывод.* Это не запрос плагина, но страницы, которые вы по нему сделаете, будут ходить на сторонний хост:

| Файл | Строка | Что предписано |
|---|---|---|
| `skills/taste-skill/SKILL.md` | 269 | `https://picsum.photos/seed/{descriptive-seed}/{w}/{h}` для плейсхолдер-фотографии |
| `skills/taste-skill/SKILL.md` | 626 | «NO broken Unsplash links» → использовать `picsum.photos/seed/...` |
| `skills/taste-skill/SKILL.md` | 277 | `https://cdn.simpleicons.org/{slug}/ffffff` для брендовых иконок |
| `skills/taste-skill-v1/SKILL.md` | 124 | `https://picsum.photos/seed/{random_string}/800/600` |
| `skills/gpt-tasteskill/SKILL.md` | 63 | `https://picsum.photos/seed/{keyword}/1920/1080` + CSS-фильтры, «чтобы не выглядели скучным стоком» |
| `skills/minimalist-skill/SKILL.md` | 66 | `https://picsum.photos/seed/{context}/1200/800` |
| `skills/redesign-skill/SKILL.md` | 43 | `https://picsum.photos/seed/{name}/1920/1080` как фон героя/блоков |
| `skills/stitch-skill/DESIGN.md` | 117 | `picsum.photos/seed/{id}/800/600` или SVG UI Avatars |
| `skills/stitch-skill/SKILL.md` | 112 | `picsum.photos` или SVG-аватары |

Итого 8 файлов из 13 скиллов тянут стоковые фото со стороннего хоста в результат. Ничего не отправляется наружу — уходит только запрос картинки с готовой страницы, — но для YurKom это прямое столкновение с двумя правилами: «НОЛЬ стоковых картинок (рукопожатия, молотки судьи, весы)» из CLAUDE.md и нулём внешних запросов, зафиксированным в `demo-00-baseline.html`.

### 4.4. SVG-ассеты

Восемь `.svg` в `taste-audit/assets/` проверены на `<script`, `onload=`, `onerror=`, `xlink:href="http`, `href="http` — **по нулю в каждом**. Шестнадцать растровых `.webp`/`.png` — ассеты README, не разбирались.

---

## 5. Чтение окружения, `~/.claude`, `.env`, истории сессий, git-конфига

**Обращений нет ни в одном из двух репозиториев.**

Grep по `os.environ`, `getenv`, `process.env`, `.env`, `~/.claude`, `.claude/`, `gitconfig`, `git config`, `.git/`, `homedir`, `expanduser`, `USERPROFILE`, `Path.home`, `history`, `transcript`, `.jsonl`, `projects/`:

| Репозиторий | Совпадений | Что это на самом деле |
|---|---|---|
| `emilkowalski/skills` | 4 | `apple-design/SKILL.md:43,49` — «velocity/position **history**» указателя для инерции жеста; `prototype/PICKER.md:176` — `history.replaceState()`, браузерный History API; `write-swift/SKILL.md:298` — `log collect`, история лога устройства |
| `Leonxlnx/taste-skill` | 6 | `README.md:229-233` — бейдж `star-history.com`; `research/laziness/root-causes/output-limits.md:11,15` — «conversation **history** capping», текст исследования об усечении контекста у LLM |

Ни одного чтения переменных окружения, ни одного обращения к `~/.claude`, к `.env`, к git-конфигу или к транскриптам сессий. `allowed-tools` не объявлен ни в одном из 25 `SKILL.md` — расширенных прав ни один скилл себе не просит.

---

## 6. postinstall, preinstall и скрипты установки

**Нет ни у одного.** `package.json` отсутствует в обоих репозиториях, поэтому npm-хуков жизненного цикла (`postinstall`, `preinstall`, `prepare`, `prepublish`) физически нет.

Grep по `postinstall|preinstall|"prepare"|prepublish|npm install|npm i |pnpm add|yarn add|pip install|curl … | sh`:

| Репозиторий | Совпадений | Что это |
|---|---|---|
| `emilkowalski/skills` | 2 | `animate-expo/RECIPES.md:13` и `animate-expo/SKILL.md:76` — указание использовать `npx expo install`, а **не** `npm install`, чтобы версии совпали с SDK. Это совет автору кода, а не установка чего-либо плагином |
| `Leonxlnx/taste-skill` | 12 | `skills/taste-skill/SKILL.md:991-1022` — `npm install @material/web`, `@fluentui/react-components`, `@carbon/react`, `@radix-ui/themes`, `@primer/css`, `govuk-frontend`, `uswds`, `yarn add @atlaskit/*` и др. |

Про 12 совпадений у taste-skill отдельно: это **не** install-скрипт плагина, он ничего не ставит при подключении. Но скилл предписывает агенту поставить выбранную дизайн-систему в ваш проект, и это установка пакетов из сети со всеми обычными последствиями. Решение о такой установке должно приниматься явно, а не как побочный эффект дизайнерской подсказки.

Исполняемый бит стоит ровно на одном файле во всех 87 файлах обоих репозиториев — `taste-audit/skill.sh`, содержимое которого приведено в 4.1 и сводится к `echo` пути.

---

## 7. Расхождения с текущей записью DESIGN-KB §10

Зафиксировано, потому что §10 писался 31.07.2026, а состав с тех пор поехал.

| Утверждение в §10 | Факт на 02.09.2026 |
|---|---|
| «`emilkowalski/skills` — 7 скиллов» | **12 скиллов.** Добавились `animate`, `animate-expo`, `ask-sonner`, `prototype`, `write-swift`; `find-animation-opportunities`, `animation-vocabulary`, `apple-design`, `pick-ui-library`, `improve-animations`, `review-animations`, `emil-design-eng` на месте |
| «`Leonxlnx/taste-skill` — 14 скиллов, из них нужен один — `design-taste-frontend`» | **13 скиллов.** Скилл `design-taste-frontend` на месте (`skills/taste-skill/SKILL.md`), команда установки из §10 остаётся валидной. Рядом появился `design-taste-frontend-v1` — прежняя версия, оставленная в репозитории |
| «Оценки на агрегаторах прямо помечены "не аудит безопасности"» | Подтверждается: настоящий разбор — первый фактический аудит обоих по коду |

---

## 8. Что осталось непроверенным

- **Содержимое инструкций не оценивалось на качество** — проверялась безопасность и поведение, а не то, насколько хороши советы по дизайну.
- **Цена контекста в токенах не измерялась** ни у одного из двух: замер требует подключения и запуска, что запрещено режимом. У taste-skill объём заметно больше (`skills/taste-skill/SKILL.md` — за тысячу строк), но числа без запуска я не привожу.
- **Растровые ассеты `taste-skill`** (16 `.webp`/`.png`) не разбирались побайтово. Это картинки README; они не попадают ни в контекст, ни в вывод.
- **История репозиториев не смотрелась** — клоны сделаны `--depth 1`. Проверено ровно то состояние, что лежит в указанных коммитах; был ли в прошлом другой код, отсюда не видно.
- **Репутация авторов не проверялась.** Emil Kowalski в §10 уже описан как автор Sonner и `animations.dev`, что согласуется с содержимым (`skills/ask-sonner/` документирует его же библиотеку). Leon Lin — личность не устанавливалась, только почта из коммита.

---

## 9. Рекомендация

`emilkowalski/skills` — **самый чистый плагин из всех, что проверялись в этом проекте**, включая `ui-ux-pro-max` и `impeccable`. Репозиторий физически не может ничего сделать: в нём нет ни одной строки исполняемого кода. Единственный вид риска — объём контекста, поэтому подключать выборочно, как и записано в §10.

`Leonxlnx/taste-skill` по механике тоже безопасен: хуков нет, своей сети нет, окружение не читает, при установке ничего не выполняет. Риск здесь не в плагине, а в том, что он диктует **вашему** результату: стоковые фото с `picsum.photos` в восьми местах и установка npm-пакетов в проект в двенадцати. Для YurKom первое несовместимо с правилом «ноль стоковых картинок» напрямую. Если брать — то только `design-taste-frontend`, и с осознанием, что инструкции про `picsum.photos` придётся игнорировать вручную либо держать скилл выключенным на этом проекте.
