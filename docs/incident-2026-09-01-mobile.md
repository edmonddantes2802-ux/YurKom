# Инцидент 2026-09-01 — сайт не открывается с телефона у части людей

**Симптом:** у 3 из 5 человек `mitragost.ru` не открылся с телефона при включённом и выключенном VPN, при этом с десктопа и из внешней проверки apex и www отдают 200; текста ошибки от пользователей нет.

Разбор выполнен с рабочей машины разработчика, только чтение. На VPS не подключались, конфиги не менялись.

---

## 1. Оговорки к методике — читать до таблицы

Три вещи влияют на то, как читать цифры ниже.

**`dig` в системе отсутствует.** Проверено `which dig` — команды нет. Вместо неё использованы `nslookup` и PowerShell `Resolve-DnsName`; последняя, в отличие от `nslookup`, показывает TTL. Замена названа явно, а не подставлена молча.

**На машине включён локальный прокси.** `HTTP_PROXY=HTTPS_PROXY=http://127.0.0.1:10809`. Первые запуски `curl` шли через него — это видно по заголовкам `Proxy-Connection: keep-alive` и `HTTP/1.1 200 Connection established` в ответе. Все результаты в этом документе перепроверены с `--noproxy '*'` и приведены по прямому пути. Разницы в кодах ответа между прокси и прямым путём не обнаружено.

**Команда для Г2 из задания диагностирует не то, что должна.** Проверка была сформулирована как

```
echo | openssl s_client -connect mitragost.ru:443 -servername mitragost.ru 2>/dev/null | grep -c 'BEGIN CERTIFICATE'
```

Без флага `-showcerts` `openssl s_client` печатает только листовой сертификат — по определению, независимо от того, сколько их отдал сервер. Эта команда вернёт `1` и на исправном сервере, и на сервере с оборванной цепочкой, то есть обрыв цепочки ею не выявляется в принципе. Она действительно вернула `1`, но этот `1` ничего не значит. Корректный счёт — с `-showcerts` — дал `3`. В таблице приведены обе цифры.

---

## 2. Таблица гипотез

| Гипотеза | Команда | Вывод | Вердикт |
|---|---|---|---|
| **Г1** порт 80 не отвечает / отвечает без редиректа | `curl --noproxy '*' -sSI http://mitragost.ru`<br>`curl --noproxy '*' -sSI http://www.mitragost.ru` | Оба хоста: `HTTP/1.1 301 Moved Permanently`, `Server: nginx/1.18.0 (Ubuntu)`. Apex → `Location: https://mitragost.ru/`, www → `Location: https://www.mitragost.ru/`. Таймаутов и отказов в соединении нет, `200` без редиректа нет. | **Опровергнута** |
| **Г2** цепочка сертификата оборвана | `... -showcerts \| grep -c 'BEGIN CERTIFICATE'` | Заданная команда (без `-showcerts`): `1` — величина недиагностичная, см. раздел 1. Корректная команда (с `-showcerts`): **`3`**. Цепочка: `0 s:CN=mitragost.ru` → `1 s:C=US, O=Let's Encrypt, CN=YR2` → `2 s:C=US, O=ISRG, CN=Root YR`, валидация уходит на `depth=3 CN=ISRG Root X1`. `Verify return code: 0 (ok)`. Издатель листового сертификата — `Let's Encrypt YR2`, и он присутствует в выводе отдельным сертификатом. То же самое для SNI `www.mitragost.ru`: 3 сертификата, `Verify return code: 0`. | **Опровергнута** |
| **Г3** AAAA-запись ведёт туда, где никто не слушает | `Resolve-DnsName -Type AAAA` на `8.8.8.8`, `1.1.1.1`, `77.88.8.8` и на всех шести авторитативных NS Beget | AAAA не вернулась **нигде** — ни для apex, ни для www, ни на одном резолвере. Записи не существует. Проверка `curl -6` не запускалась: адреса, к которому подключаться, нет. | **Снята** (гипотеза не применима) |
| **Г4** A-запись или TTL расходятся с ожидаемым | `Resolve-DnsName -Type A` на трёх публичных резолверах и на шести авторитативных NS | Все двенадцать авторитативных ответов (6 NS × 2 имени) и все три публичных резолвера согласованы: `A = 155.212.141.76`, `TTL = 300`. Совпадает с ожидаемым `155.212.141.76`. NS: `ns1/ns2.beget.ru`, `ns1/ns2.beget.com`, `ns1/ns2.beget.pro`. | **Опровергнута** |

Ни одна из четырёх заданных гипотез причину не объясняет.

---

## 3. Что подтверждено фактом

Всё ниже — из вывода команд, приведённого в разделе 2 и в разделе 8.

- **Сайт живой по всем четырём точкам входа.** `http://mitragost.ru`, `http://www.mitragost.ru` → 301 на https; `https://mitragost.ru`, `https://www.mitragost.ru` → `200 OK`, `Content-Length: 44705`, `x-nextjs-cache: HIT`. Соединение с этой машины — 17 мс (`time_connect=0.017210`), полный ответ 64 мс.
- **Впереди стоит nginx, а не Traefik.** Все ответы, включая редиректы с 80, несут `Server: nginx/1.18.0 (Ubuntu)`. Traefik таким заголовком не представляется.
- **Сертификат покрывает оба имени и свежий.** `subjectAltName: DNS:mitragost.ru, DNS:www.mitragost.ru`, `notBefore=Aug 27 09:56:01 2026 GMT`, `notAfter=Nov 25 09:56:00 2026 GMT`. Выпущен за пять дней до инцидента.
- **TLS 1.2 и TLS 1.3 оба работают.** Принудительный `-tls1_2` даёт `Protocol: TLSv1.2, Cipher: ECDHE-RSA-AES256-GCM-SHA384`; `-tls1_3` даёт `TLSv1.3`. Клиенты, умеющие только 1.2, не отсекаются.
- **`default_server` объявлен на обоих портах.** На 80 запрос с чужим `Host` и запрос по голому IP дают `curl: (52) Empty reply from server` — обрыв без ответа, поведение `return 444`. На 443 запрос с чужим SNI и запрос без SNI дают самоподписанную заглушку `subject=CN=qrexuylnzz.local, issuer=CN=qrexuylnzz.local`, `Verify return code: 18`. Требование SECURITY-KB:435 объявлять `default_server` явно на обоих портах — выполнено. Чужой сайт вместо нашего не отдаётся.
- **IP принадлежит российскому хостингу.** RDAP RIPE для `155.212.141.76`: диапазон `155.212.128.0 – 155.212.147.255`, `name: RU-BEGET-19911202`, `country: RU`, `type: ALLOCATED PA`, registrant `BEGET-MNT`.
- **Сжатие включено.** С `--compressed` приходит `Content-Encoding: gzip`, тело 8338 байт против 44705 без сжатия.
- **HTTP/2 не согласуется.** `No ALPN negotiated`, `http_version=1.1`. Весь мобильный трафик идёт по HTTP/1.1.
- **OCSP stapling выключен.** `-status` даёт `OCSP response: no response sent`.
- **В сертификате нет OCSP-адреса вообще.** `Authority Information Access: CA Issuers - URI:http://yr2.i.lencr.org/` — только CA Issuers, поля OCSP нет. Отзыв проверяется исключительно по CRL: `http://yr2.c.lencr.org/87.crl`, по plain HTTP.
- **Заголовка HSTS в ответе нет.** Это к лучшему для диагностики: пользователь, однажды получивший ошибку сертификата, не заперт политикой и может повторить попытку.

Отдельно — **воспроизведённый на этой машине отказ, который выглядит как «сайт не открывается»**. `curl` со Schannel и включённой проверкой отзыва падает на `mitragost.ru` с ошибкой:

```
curl: (35) schannel: next InitializeSecurityContext failed:
CRYPT_E_REVOCATION_OFFLINE (0x80092013)
```

и отдаёт `200 OK` только с `--ssl-no-revoke`. Отказ воспроизводится и через прокси, и напрямую. Механика ясна: stapling выключен, OCSP в сертификате нет, значит клиент обязан сходить за CRL на `http://yr2.c.lencr.org/87.crl`; когда этот поход не удаётся, клиент со строгой проверкой отзыва отклоняет соединение целиком. Это факт про Schannel на конкретной машине. Переносить его на мобильные браузеры без данных нельзя — см. раздел 4.

---

## 4. Что осталось непроверенным и почему

- **Что именно видели пользователи.** Текста ошибки нет. Без него нельзя отличить ошибку сертификата от таймаута, от отказа DNS и от «страница открылась, но пустая». Это главный отсутствующий факт, и он не добывается никакими командами с этой машины.
- **Поведение мобильных операторов.** Проверить путь от сети МТС/Мегафон/Билайн/Т2 до `155.212.141.76` с рабочей машины невозможно — здесь другой канал. Блокировка по IP на стороне оператора, DPI по SNI, потери на MTU — всё это отсюда не видно.
- **Кэш DNS у операторских резолверов.** Авторитативные NS согласованы, но операторские резолверы регулярно держат записи дольше TTL. Домен опубликован недавно (сертификат выписан 27.08.2026), поэтому «у части людей закэширован прежний адрес» остаётся живой версией — и отсюда она не проверяется, нужен запрос из сети оператора.
- **Новая корневая иерархия Let's Encrypt.** Сертификат выдан промежуточным `YR2` под корнем `ISRG Root YR` — не под привычным `R10`/`R11`. На этой машине валидация прошла (`Verify return code: 0`) с уходом на `ISRG Root X1` на depth 3, то есть кросс-подпись отдаётся. Но как этот корень воспринимают конкретные мобильные trust store — с рабочей машины не проверяется, нужен реальный телефон.
- **Строгость проверки отзыва в мобильных браузерах.** Отказ `CRYPT_E_REVOCATION_OFFLINE` воспроизведён только для Schannel. Делает ли мобильный Chrome/Safari hard-fail при недоступном CRL — здесь не измеряется.
- **Последствия самоподписанной заглушки на :443.** Установлено, что при недоставленном SNI клиент получает `CN=qrexuylnzz.local` вместо разрыва соединения, то есть видит ошибку сертификата, а не «нет ответа». Доходит ли SNI до сервера у пострадавших пользователей — неизвестно, поэтому связь этой заглушки с симптомом **не доказана**, она остаётся фактором риска, а не причиной.

---

## 5. Требует человека

По убыванию ценности. Первые два пункта — сбор данных, без них остальное гадание.

**5.1. Взять у пострадавших точный текст ошибки.** Скриншот целиком, не пересказ. Нужно различить: «Ваше подключение не защищено» / `ERR_CERT_*` (сертификат), `ERR_CONNECTION_TIMED_OUT` (сеть), `ERR_NAME_NOT_RESOLVED` (DNS), `ERR_CONNECTION_RESET` (DPI). Каждый из четырёх вариантов ведёт к своему исправлению, и они несовместимы. Заодно записать: оператор, модель и версия ОС, браузер, было ли включено какое-либо VPN-приложение в момент попытки.

**5.2. Попросить одного пострадавшего сделать три проверки с телефона по мобильной сети, при выключенном VPN.**
- Открыть `http://155.212.141.76` — ожидается пустой ответ или ошибка соединения (это штатное поведение `default_server`). Если тут таймаут, а не мгновенный обрыв — пакеты до сервера не доходят, проблема на пути оператора.
- Открыть `https://mitragost.ru` в режиме инкогнито — исключает кэш и старую HSTS-политику.
- Проверить, что телефон резолвит домен в `155.212.141.76`, а не в другой адрес (любой DNS-lookup из мобильного приложения или `nslookup mitragost.ru` в Termux).

**5.3. Включить OCSP stapling или убедиться, что он не нужен.** На VPS в серверном блоке `mitragost.ru`: `ssl_stapling on; ssl_stapling_verify on;` и `ssl_trusted_certificate` с полной цепочкой. Оговорка: в выданном сертификате поля OCSP нет вообще, только CRL, поэтому stapling может оказаться бессмысленным для этой иерархии Let's Encrypt — сначала проверить, отдаёт ли nginx staple после включения (`openssl s_client -status`). Делать только после 5.1: если ошибка у людей не про сертификат, этот пункт не нужен.

**5.4. Убрать самоподписанную заглушку с `default_server` на :443.** Сейчас клиент с недоставленным SNI получает `CN=qrexuylnzz.local` и ошибку сертификата вместо чистого разрыва. Правильное поведение — `ssl_reject_handshake on;` в `default_server`-блоке для 443. **Препятствие:** директива появилась в nginx 1.19.4, на сервере стоит 1.18.0 — потребуется обновление nginx, а это отдельная работа с проверкой каждого vhost до и после. Не выполнять как побочное действие.

**5.5. Включить HTTP/2.** `listen 443 ssl http2;` в серверном блоке. Сейчас `No ALPN negotiated`. На причину недоступности это не влияет и симптом не лечит — только скорость на мобильных. Делать последним.

**5.6. Не трогать DNS.** Все шесть авторитативных NS согласованы, A и TTL корректны, AAAA отсутствует. Правки в зоне сейчас только внесут расхождение.

---

## 6. Заготовка строки для раздела «Разбор ошибок» (MITRAGOST-KB §7)

**Не заполнять, пока причина не установлена.** Причина на 2026-09-01 не найдена: все четыре проверенные гипотезы опровергнуты или сняты, а версии, оставшиеся в живых, с рабочей машины не проверяются.

| Симптом | Правило |
|---|---|
| _(заполнить после 5.1 — точной формулировкой того, что видели пользователи)_ | _(заполнить после установления причины)_ |

---

## 7. Сверка KB с содержимым репозитория

Задание требует сказать прямо, какая из двух версий инфраструктуры подтверждается репозиторием. Ответ: **ни одна**.

`MITRAGOST-KB.md` §2 утверждает: «деплой Coolify/Docker на VPS, **Traefik впереди**». `SECURITY-KB.md:434` описывает противоположное состояние: «после ухода Traefik Coolify управляет контейнерами, но не маршрутизацией; **vhost дописывается в nginx руками**, поле Domains ни на что не влияет».

Поиск по репозиторию (`find` по `*compose*`, `*traefik*`, `*nginx*`, `*.conf`, `Caddyfile`, `*.yml`, `*.yaml`, вне `node_modules`/`.next`/`.git`) нашёл ровно один YAML — `.github/workflows/guard.yml`, файл CI. Конфигов прокси в репозитории нет.

Что в репозитории есть по четырём запрошенным пунктам:

| Что искали | Где задаётся в репозитории |
|---|---|
| слушатель на 80 | **Нигде.** Контейнер слушает 3000: [Dockerfile:40-42](../Dockerfile#L40-L42) — `EXPOSE 3000`, `ENV PORT=3000`, `ENV HOSTNAME=0.0.0.0` |
| редирект 80→443 | **Нигде.** Ни в [next.config.js](../next.config.js) (там только `output: 'standalone'`, `poweredByHeader: false`, `isrFlushToDisk: false`), ни в Dockerfile, ни в каком-либо конфиге |
| выпуск и отдача TLS | **Нигде.** Ни certbot, ни acme, ни путей к сертификатам |
| маршрутизация по домену | **Нигде.** Единственное упоминание домена — [lib/site.ts:6](../lib/site.ts#L6): `SITE_URL = process.env.NEXT_PUBLIC_SITE_URL \|\| 'https://mitragost.ru'`, и это база для sitemap, robots, канонических ссылок и JSON-LD, а не маршрутизация |

Вся терминация TLS, редирект и выбор vhost живут на VPS, вне git. Поэтому репозиторий не может ни подтвердить, ни опровергнуть ни Traefik, ни ручной nginx — он про них молчит, и выбирать версию «по удобству» здесь не из чего.

**Косвенно версию SECURITY-KB поддерживает внешний факт, а не репозиторий:** все ответы сервера несут `Server: nginx/1.18.0 (Ubuntu)`, включая редиректы с порта 80. Traefik так не представляется. Это согласуется с описанным в SECURITY-KB:434 гибридным состоянием «Coolify держит контейнеры, nginx держит маршрутизацию». Формально это наблюдение за живым сервером, а не чтение конфига: заголовок `Server` можно переписать, и окончательно вопрос закрывается только просмотром `/etc/nginx/` на VPS, что в этой сессии запрещено.

**Вывод для KB:** `MITRAGOST-KB.md` §2 в части «Traefik впереди» противоречит наблюдаемому поведению боевого сервера. Строку следует поправить — но после подтверждения на VPS, не по этому документу.

---

## 8. Полные выводы команд

```
$ which dig
which: no dig in (...)                       # команды нет, замена — nslookup / Resolve-DnsName

$ env | grep -i proxy
NO_PROXY=registry.npmjs.org,.npmjs.org
HTTPS_PROXY=http://127.0.0.1:10809
HTTP_PROXY=http://127.0.0.1:10809

$ curl --noproxy '*' -sSI http://mitragost.ru
HTTP/1.1 301 Moved Permanently
Server: nginx/1.18.0 (Ubuntu)
Date: Tue, 01 Sep 2026 15:25:45 GMT
Content-Type: text/html
Content-Length: 178
Connection: keep-alive
Location: https://mitragost.ru/

$ curl --noproxy '*' -sSI http://www.mitragost.ru
HTTP/1.1 301 Moved Permanently
Server: nginx/1.18.0 (Ubuntu)
Date: Tue, 01 Sep 2026 15:25:45 GMT
Content-Type: text/html
Content-Length: 178
Connection: keep-alive
Location: https://www.mitragost.ru/

$ curl --noproxy '*' -sSIL https://mitragost.ru
curl: (35) schannel: next InitializeSecurityContext failed:
CRYPT_E_REVOCATION_OFFLINE (0x80092013)

$ curl --noproxy '*' -sSIL --ssl-no-revoke https://mitragost.ru
HTTP/1.1 200 OK
Server: nginx/1.18.0 (Ubuntu)
Date: Tue, 01 Sep 2026 15:25:48 GMT
Content-Type: text/html; charset=utf-8
Content-Length: 44705
Connection: keep-alive
Vary: rsc, next-router-state-tree, next-router-prefetch, next-router-segment-prefetch, Accept-Encoding
x-nextjs-cache: HIT
x-nextjs-prerender: 1
x-nextjs-stale-time: 300
Cache-Control: s-maxage=31536000
ETag: "jkwal9yc8nt83"

$ curl --noproxy '*' -sSIL --ssl-no-revoke https://www.mitragost.ru
HTTP/1.1 200 OK        # заголовки идентичны apex

$ curl ... -w '...' https://mitragost.ru
http_version=1.1 scheme=https ip=155.212.141.76 port=443 tls=0
time_connect=0.017210 time_appconnect=0.036695 time_total=0.063789 size=44705

# --- DNS (замена dig) ---
$ Resolve-DnsName mitragost.ru      -Type A -Server 8.8.8.8   ->  A TTL=300  155.212.141.76
$ Resolve-DnsName www.mitragost.ru  -Type A -Server 8.8.8.8   ->  A TTL=300  155.212.141.76
$ ... то же на 1.1.1.1 и 77.88.8.8                            ->  идентично
$ Resolve-DnsName mitragost.ru      -Type AAAA -Server 8.8.8.8 ->  записей нет
$ Resolve-DnsName www.mitragost.ru  -Type AAAA -Server 8.8.8.8 ->  записей нет

# все шесть авторитативных NS, оба имени — без единого расхождения:
ns1.beget.ru   mitragost.ru      A TTL=300  155.212.141.76
ns1.beget.ru   www.mitragost.ru  A TTL=300  155.212.141.76
ns2.beget.ru   mitragost.ru      A TTL=300  155.212.141.76
ns2.beget.ru   www.mitragost.ru  A TTL=300  155.212.141.76
ns1.beget.com  mitragost.ru      A TTL=300  155.212.141.76
ns1.beget.com  www.mitragost.ru  A TTL=300  155.212.141.76
ns2.beget.com  mitragost.ru      A TTL=300  155.212.141.76
ns2.beget.com  www.mitragost.ru  A TTL=300  155.212.141.76
ns1.beget.pro  mitragost.ru      A TTL=300  155.212.141.76
ns1.beget.pro  www.mitragost.ru  A TTL=300  155.212.141.76
ns2.beget.pro  mitragost.ru      A TTL=300  155.212.141.76
ns2.beget.pro  www.mitragost.ru  A TTL=300  155.212.141.76

$ Resolve-DnsName mitragost.ru -Type NS -Server 8.8.8.8
NS TTL=300  ns1.beget.ru / ns2.beget.ru / ns1.beget.com / ns2.beget.com / ns1.beget.pro / ns2.beget.pro

# --- TLS ---
$ echo | openssl s_client -connect mitragost.ru:443 -servername mitragost.ru 2>/dev/null | grep -c 'BEGIN CERTIFICATE'
1                      # команда из задания; без -showcerts всегда 1, величина недиагностичная

$ echo | openssl s_client -connect mitragost.ru:443 -servername mitragost.ru -showcerts 2>/dev/null | grep -c 'BEGIN CERTIFICATE'
3                      # корректный счёт

$ echo | openssl s_client ... -showcerts | grep -E 'subject=|issuer='
subject=CN=mitragost.ru
issuer=C=US, O=Let's Encrypt, CN=YR2

$ ... -showcerts (цепочка и верификация)
depth=3 C=US, O=Internet Security Research Group, CN=ISRG Root X1
depth=2 C=US, O=ISRG, CN=Root YR
depth=1 C=US, O=Let's Encrypt, CN=YR2
depth=0 CN=mitragost.ru
Certificate chain
 0 s:CN=mitragost.ru
 1 s:C=US, O=Let's Encrypt, CN=YR2
 2 s:C=US, O=ISRG, CN=Root YR
Verify return code: 0 (ok)

$ ... то же для SNI www.mitragost.ru
3 сертификата, Verify return code: 0 (ok)

$ ... | openssl x509 -noout -subject -issuer -dates -ext subjectAltName
subject=CN=mitragost.ru
issuer=C=US, O=Let's Encrypt, CN=YR2
notBefore=Aug 27 09:56:01 2026 GMT
notAfter=Nov 25 09:56:00 2026 GMT
X509v3 Subject Alternative Name:
    DNS:mitragost.ru, DNS:www.mitragost.ru

$ ... | openssl x509 -noout -ext authorityInfoAccess,crlDistributionPoints
Authority Information Access:
    CA Issuers - URI:http://yr2.i.lencr.org/          # поля OCSP нет
X509v3 CRL Distribution Points:
    URI:http://yr2.c.lencr.org/87.crl

$ echo | openssl s_client ... -status | grep 'OCSP response'
OCSP response: no response sent

# принудительные версии TLS
tls1     : Protocol: TLSv1.3        # сервер согласовал 1.3
tls1_1   : Protocol: TLSv1.3
tls1_2   : Protocol: TLSv1.2  Cipher: ECDHE-RSA-AES256-GCM-SHA384
tls1_3   : Protocol: TLSv1.3

$ echo | openssl s_client -connect mitragost.ru:443 -servername mitragost.ru
New, TLSv1.3, Cipher is TLS_AES_256_GCM_SHA384
Peer signature type: rsa_pss_rsae_sha256
No ALPN negotiated
Verify return code: 0 (ok)

# --- default_server (проверка из SECURITY-KB:435) ---
$ curl --noproxy '*' -sSI -H "Host: nesuschestvuet.example" http://155.212.141.76
curl: (52) Empty reply from server

$ curl --noproxy '*' -sSI http://155.212.141.76
curl: (52) Empty reply from server

$ echo | openssl s_client -connect 155.212.141.76:443 -servername nesuschestvuet.example
subject=CN=qrexuylnzz.local
issuer=CN=qrexuylnzz.local
Verify return code: 18 (self-signed certificate)

$ echo | openssl s_client -connect 155.212.141.76:443 -noservername
subject=CN=qrexuylnzz.local
issuer=CN=qrexuylnzz.local
Verify return code: 18 (self-signed certificate)

# --- сжатие ---
$ curl --noproxy '*' -sS --ssl-no-revoke --compressed -D - -o /dev/null https://mitragost.ru/
HTTP/1.1 200 OK
Content-Encoding: gzip
[transfer size=8338]                            # против 44705 без сжатия

# --- принадлежность IP ---
$ curl -sS https://rdap.db.ripe.net/ip/155.212.141.76
handle:  155.212.128.0 - 155.212.147.255
name:    RU-BEGET-19911202
country: RU
type:    ALLOCATED PA
entities: BEGET-MNT (registrant), BGT-RIPE (technical), AR16577-RIPE (abuse)
```
