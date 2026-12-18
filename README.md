# Календарь звонков (продолжение)


[![hexlet-check](https://github.com/arina-sotnikova/ai-for-developers-project-387/actions/workflows/hexlet-check.yml/badge.svg)](https://github.com/arina-sotnikova/ai-for-developers-project-387/actions)

Интегрируйте работу агентов в GitHub проект

Учебный проект Хекслета: https://ru.hexlet.io/programs/ai-for-developers
Как это должно работать: https://files.hexlet.app/a/2ipc5m

## Описание проекта

«Запись на звонок» это упрощённый сервис бронирования времени по мотивам Cal.com.

Cal.com это сервис, где пользователь публикует доступные интервалы, а другой человек выбирает свободное время и бронирует встречу. У нашего приложения тот же базовый сценарий: владелец публикует доступное время для встреч, а другой пользователь выбирает свободный слот и записывается на звонок.

В проекте нет авторизации, личных кабинетов и интеграций с внешними календарями. Функциональность намеренно ограничена, чтобы сосредоточиться на главном.

Владелец календаря в приложении один и задан заранее. Он заводит типы встреч, у каждого есть название, описание и длительность, и смотрит список предстоящих встреч всех типов. Гость заходит без регистрации, выбирает тип встречи, открывает календарь на ближайшие 14 дней и записывается на свободный слот. Слот длится столько, сколько выбранный тип встречи. Одно и то же время нельзя занять дважды, даже разными типами встреч.

Окно записи занимает 14 календарных дней и сдвигается с течением времени. Длительность слота совпадает с длительностью типа встречи. Пересечение интервалов запрещено, включая частичное наложение разных типов. Следующая встреча может начинаться в момент окончания предыдущей. Правила действуют и для двух запросов, пришедших одновременно.

Данные хранятся в памяти процесса. После нового выката, перезапуска или сна сервиса типы встреч и записи сбрасываются — не используйте сервис для хранения реальных данных.

## Публичный запуск

Приложение опубликовано на Railway: https://booking-a-call-production.up.railway.app/

Деплой подключён к репозиторию первого проекта `arina-sotnikova/ai-for-developers-project-386`; данные хранятся в памяти и могут сбрасываться после нового выката, перезапуска или сна сервиса.

## Сценарий использования

Владелец в приложении один и задан заранее, Гость заходит без регистрации. Сценарий проходит путь от создания типа встречи до появления записи в списке Владельца.

### Владелец создаёт тип встречи

1. Владелец открывает страницу `/owner/meeting-types`, где видит свои типы встречи, и нажимает «Создать тип встречи».
2. На странице `/owner/meeting-types/new` заполняет обязательные поля «Название», «Описание» и «Длительность», выбирая «15 минут», «30 минут», «45 минут» или «60 минут», и нажимает «Создать тип встречи».
3. После сохранения Владелец возвращается на `/owner/meeting-types`, видит сообщение «Тип встречи создан.» и новый тип встречи в списке. Гости могут выбрать его на `/booking`.

### Гость записывается на звонок

4. Гость открывает главную страницу сервиса и нажимает «Записаться».
5. На странице `/booking` Гость выбирает тип встречи.
6. В календаре на странице `/booking` Гость выбирает день в окне записи, если в этот день есть свободные слоты. День без свободных слотов виден, но выбрать его нельзя; выходные также недоступны, а даты вне окна записи не показываются.
7. Гость выбирает свободный слот. Выбор не резервирует время: другой Гость тоже может увидеть этот старт до создания записи. Сервис показывает только те старты, интервал которых не пересекается с уже созданными встречами любого типа. Кнопка «Продолжить» становится доступной после выбора типа встречи, дня и слота. При нажатии сервис повторно запрашивает слоты выбранного дня: если слот всё ещё свободен, Гость переходит на `/booking/guest-details`; иначе остаётся на `/booking`, слот сбрасывается и показывается «Это время уже занято. Выберите другой слот.»
8. На странице `/booking/guest-details` Гость вводит имя в поле «Ваше имя», email в поле «Email» и при желании тему разговора в поле «Тема разговора». Тема — одна строка длиной до 100 символов; поле помечено «Необязательно». Тема из одних пробелов считается пустой, а пробелы по краям не учитываются. Для недопустимой темы показывается ошибка «Тема должна быть не длиннее 100 символов.» или «Тема должна быть одной строкой.». Ошибки имени и email появляются при уходе из поля или попытке отправить форму. Кнопка «Записаться» доступна при заполненных имени и корректном email; пустая тема не мешает отправке.
9. После успешной записи Гость переходит на `/booking/confirmation` и видит заголовок «Бронь подтверждена. До встречи!». Если тема указана, она показывается отдельной строкой под заголовком; без темы дополнительная строка отсутствует. Ниже показаны тип встречи, дата, время в часовом поясе устройства, имя и email. Кнопка «Забронировать ещё» возвращает к выбору записи. При создании записи сервис ещё раз проверяет, что слот свободен. Если слот занял другой Гость, показывается «Это время уже занято. Выберите другой слот.», имя, email и тема сохраняются. Гость нажимает «Назад», выбирает новый слот на `/booking` и отправляет форму повторно. Созданный слот больше не предлагается другим Гостям.

### Владелец видит запись

10. Владелец открывает список предстоящих встреч на `/owner/meetings`. Порядок записей — от ближайшей к более поздним; для каждой показаны тип встречи, дата, время по часовому поясу Владельца (`Europe/Moscow`) и имя Гостя. Если тема указана, она показывается отдельной строкой под именем Гостя с подписью «Тема разговора»; длинная тема переносится. Без темы запись отображается как раньше. Уже начавшиеся записи не показываются. Если предстоящих записей нет, отображается «Предстоящих встреч пока нет.»
11. Это время больше не предлагается другим Гостям ни для этого типа встречи, ни для любого другого.

## Стек

- Node.js, TypeScript, npm workspaces
- Backend: Fastify
- Контракт API: TypeSpec → OpenAPI → клиентский SDK
- Frontend: React, Vite, Mantine, React Router
- Проверки: Oxlint, Oxfmt, TypeScript, Vitest, Playwright Test
- Окружение: mise, hk, pitchfork
- Релизы: release-please

## Установка

Нужны Git и mise. Node.js, hk и pitchfork устанавливаются через mise.

```bash
git clone https://github.com/arina-sotnikova/ai-for-developers-project-387.git
cd ai-for-developers-project-387
mise install
mise run install
```

## Использование

Backend:

```bash
mise run dev:backend
```

Frontend:

```bash
mise run dev:frontend
```

Проверки. Перед первым запуском один раз выполните mise run browser:install — он ставит браузер для сценария Гостя, и mise run check включает его тоже:

```bash
mise run check
mise run lint
mise run typecheck
mise run test
mise run format:check
mise run format
mise run build
```

## Запуск в Docker

Соберите образ из корня репозитория и запустите контейнер:

```bash
docker build -t booking-a-call .
docker run --rm -e PORT=8080 -p 8080:8080 booking-a-call
```

После запуска приложение доступно по адресу http://localhost:8080. Контейнер запускает backend, который раздаёт собранный интерфейс; страницы и API используют один порт. Типы встреч и записи хранятся в памяти и сбрасываются при перезапуске контейнера.

## Railway MCP в OpenCode

В `opencode.json` настроен Railway MCP (`https://mcp.railway.com`). Render рассматривался первым, но создание бесплатного сервиса через Render MCP вернуло `402`: Render потребовал платёжную информацию. Так как для задания разрешены только бесплатный или пробный тарифы, деплой перенесён на Railway.

Railway MCP использует OAuth. Чтобы войти, откройте `/mcps` в OpenCode, выберите `railway` и подтвердите вход в Railway. Проверить подключение можно командой `opencode mcp list`. На этом компьютере CLI не добавлен в `PATH`, поэтому в PowerShell используйте полный путь:

```powershell
Set-Location "$HOME\hexlet-code\ai-for-developers-project-387"
& "$HOME\Downloads\opencode-cli\opencode.exe" mcp list
```

Если CLI распакован в другую папку, замените путь к `opencode.exe`. Не вставляйте секреты в чат или файлы репозитория.

## Агент OpenCode в GitHub Actions

Комментарий с командой в issue или pull request запускает OpenCode на серверах GitHub. Агент отвечает комментарием там же. Запуск происходит только после создания комментария (`issue_comment` для issue и pull request, `pull_request_review_comment` для комментария к строке diff). Вызвать агента может только владелец репозитория; комментарии ботов игнорируются.

Команды вызова:

- `/oc <задача>` — например: `/oc Объясни назначение этого issue.`
- `/opencode <задача>` — например: `/opencode Проверь описание задачи и задай уточняющие вопросы.`

На раннере устанавливается `@opencode/cli` версии `2.5.1` и используется модель `opencode/deepseek-v4.1-flash`. Агенту доступны скиллы из `mattpocock/skills` и настройки проекта из `docs/agents/`.

Ответ появится в том же issue или pull request, а прогон можно посмотреть на странице Actions в воркфлоу [opencode](https://github.com/arina-sotnikova/ai-for-developers-project-387/actions/workflows/opencode.yml). Задание работает не дольше 15 минут, шаг агента — не дольше 10 минут; для одного issue или pull request одновременно выполняется не больше одного запуска.

### Авторевью pull request

Новый или обновлённый pull request получает независимое авторевью. Оно запускается при создании PR, новом push, повторном открытии и переводе из черновика в готовый. Проверяются только нечерновые PR из веток этого репозитория, автор которых — владелец; PR из fork пропускаются. Агент создаёт PR токеном `AGENT_GITHUB_TOKEN` от имени владельца, поэтому такой PR тоже проходит авторевью автоматически.

Ревьюер читает `REVIEW.md`, описание PR со ссылками на обращение, спецификацию, тикеты и согласование человека, diff и результаты CI. В его оболочке разрешены только команды чтения: `gh pr view`, `gh pr diff`, `gh pr checks`, `gh issue view`, `gh run view`, чтение комментариев и ревью через `gh api`, а также `git diff`, `git log`, `git show` и `git status`. Права ограничены чтением кода, issue, Actions, проверок и статусов; запись разрешена только для комментария в pull request. Файлы ревьюер не меняет.

Результат появляется комментарием в том же PR. Прогоны доступны в [opencode-review](https://github.com/arina-sotnikova/ai-for-developers-project-387/actions/workflows/opencode-review.yml). Задание длится не дольше 25 минут, шаг ревью — 20 минут. Новый запуск ревью того же PR отменяет устаревший. Авторевью идёт параллельно с CI и может не увидеть его итог.

### Предел запусков на pull request

На один pull request разрешены три запуска агента. Считается каждый допущенный запрос человека, в том числе ответ на общий комментарий и комментарий к строке diff. Отмена, тайм-аут и повторный запуск тоже расходуют попытку. Счётчик берётся из истории запусков Actions, которую токен агента не может изменить. Новый PR получает отдельный лимит, а количество запусков для issue не ограничено.

После исчерпания лимита команда завершается до вызова модели. В pull request появляется комментарий «Нужен человек» с причиной (`limit_exhausted`, `timeout`, `infra` или `agent_failed`), последним SHA и ссылкой на логи. Следующий шаг выбирает человек. Администратор репозитория может изменить эти условия.

### Проверка pull request в CI

Воркфлоу `CI` запускается при push в `main` и при каждом изменении pull request. Задание `check` выполняет обычный набор проверок проекта. Задание `browser` запускается только для PR: оно проверяет приложение из точного head SHA автора, а не временный merge-коммит, и записывает trace браузерного сценария.

В артефактах прогона GitHub Actions найдите `browser-check-<head SHA>`. Внутри находятся trace и `RESULT.txt` с SHA из PR, фактическим SHA checkout и результатом сценария. Перед слиянием сравните SHA в файле с текущим head PR и откройте результат. После нового push старый артефакт остаётся, поэтому проверку нужно повторить и сверить с новым SHA.

### Шаблон pull request и критерии ревью

Описание PR заполняется по `.github/pull_request_template.md`: в нём есть разделы «Что сделано», «Связанные задачи», «Проверки», «Риск» и «Откат». Критерии ревью находятся в `REVIEW.md`; воркфлоу авторевью передаёт этот файл независимому ревьюеру.

### Защита основной ветки

Для `main` обязательна успешная проверка `CI / check`. Перед слиянием pull request эта проверка должна пройти. Обязательное обновление ветки не требуется; администратор может обойти защиту. Её можно снять одним запросом GitHub API к защите ветки.

Для запуска нужны секреты `OPENCODE_API_KEY` и `AGENT_GITHUB_TOKEN`. Добавьте их в **Settings → Secrets and variables → Actions**.

Чтобы задать вопрос, откройте issue или pull request и оставьте комментарий с `/oc` или `/opencode` и текстом задачи. Примеры: [проверка настроек и скиллов](https://github.com/arina-sotnikova/ai-for-developers-project-387/issues/1) и [объяснение учебной задачи](https://github.com/arina-sotnikova/ai-for-developers-project-387/issues/2).

### От обращения до тикетов

Новое обращение без меток triage автоматически получает предварительный разбор. Для ручного разбора в issue можно написать:

```text
/oc разбери обращение по скиллу triage, предложи следующий шаг, код пока не меняй
```

Владелец отвечает на вопросы агента и согласует ожидаемое поведение. Затем агент публикует спецификацию и тикеты командами `to-spec` и `to-tickets`, например:

```text
/oc запусти скилл to-spec: синтезируй спецификацию из этого issue и всего его обсуждения.
/oc запусти скилл to-tickets по спецификации #4 и обсуждению исходного обращения #3.
```

Владелец проверяет и согласует спецификацию и тикеты комментарием в исходном issue со ссылками на них. Дальше агент `implement-spec` работает по согласованным тикетам.

Пример цепочки: [исходное обращение #3](https://github.com/arina-sotnikova/ai-for-developers-project-387/issues/3), [спецификация #4](https://github.com/arina-sotnikova/ai-for-developers-project-387/issues/4), тикеты [#5](https://github.com/arina-sotnikova/ai-for-developers-project-387/issues/5), [#6](https://github.com/arina-sotnikova/ai-for-developers-project-387/issues/6), [#7](https://github.com/arina-sotnikova/ai-for-developers-project-387/issues/7), [комментарий согласования](https://github.com/arina-sotnikova/ai-for-developers-project-387/issues/3#issuecomment-7798691617).

### Автотриаж новых обращений

Workflow `opencode-triage` запускается только при создании issue (`issues: opened`). Задание работает только для issue от владельца репозитория и пропускает авторов-ботов. Уже подготовленные issue с метками `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix` и метками `wayfinder:*` повторно не разбираются. Спецификации и тикеты, опубликованные через `GITHUB_TOKEN`, сами не запускают новые workflow.

Автотриаж использует модель `opencode/deepseek-v4.1-flash` и `@opencode/cli` версии `2.5.1`. Агент проверяет приложение и issue, затем оставляет комментарий в том же issue; код он не меняет. Задание длится не дольше 10 минут. Для одного issue выполняется не больше одного запуска одновременно. Прогоны доступны на странице Actions в workflow [opencode-triage](https://github.com/arina-sotnikova/ai-for-developers-project-387/actions/workflows/opencode-triage.yml).

Примеры: [обращение, разобранное автотриажем](https://github.com/arina-sotnikova/ai-for-developers-project-387/issues/8), [исходное обращение](https://github.com/arina-sotnikova/ai-for-developers-project-387/issues/3), [спецификация](https://github.com/arina-sotnikova/ai-for-developers-project-387/issues/4), [тикеты](https://github.com/arina-sotnikova/ai-for-developers-project-387/issues/5), [комментарий согласования](https://github.com/arina-sotnikova/ai-for-developers-project-387/issues/3#issuecomment-7798691617).

### Аудит по расписанию

Workflow `opencode-audit` запускает аудит раз в сутки в 03:17 по Москве и вручную с выбором источника: `lighthouse` проверяет приложение по адресу из переменной `APP_URL`, а `training` использует подготовленный учебный отчёт. GitHub может задержать или пропустить запуск по расписанию; в публичном репозитории расписание отключается после 60 дней без активности. [Запуски `opencode-audit`](https://github.com/arina-sotnikova/ai-for-developers-project-387/actions/workflows/opencode-audit.yml).

Для настоящей проверки нужна переменная репозитория `APP_URL`. Она задаётся в **Settings → Secrets and variables → Actions → Variables**. Сейчас в ней указан адрес `https://booking-a-call-production.up.railway.app/`.

Агент читает репозиторий и может создавать issue и комментарии; код и pull request он не меняет. Каждая новая находка получает отдельный issue с меткой `audit`, учебная находка — с меткой `training`. Вывод каждого прогона сохраняется комментарием в [журнале аудита #12](https://github.com/arina-sotnikova/ai-for-developers-project-387/issues/12). Журнал и задачи остаются в репозитории. Отчёт прогона хранится 30 дней в артефакте `opencode-audit-<источник>-<номер запуска>`. В артефакте `lighthouse` находятся `report.json`, `lighthouse.html`, `summary.md` и `agent-output.txt`; в учебном артефакте `training` — `report.json`, `summary.md` и `agent-output.txt`. На раннере отчёты лежат вне рабочего дерева; `.lighthouseci/` добавлен в `.gitignore`.

После push с настройкой воркфлоу до ручных запусков прошёл [запуск по расписанию](https://github.com/arina-sotnikova/ai-for-developers-project-387/actions/runs/50231061127): он создал журнал #12 и задачи [#13](https://github.com/arina-sotnikova/ai-for-developers-project-387/issues/13), [#14](https://github.com/arina-sotnikova/ai-for-developers-project-387/issues/14) и [#15](https://github.com/arina-sotnikova/ai-for-developers-project-387/issues/15). Поэтому в первом ручном прогоне эти находки уже были известны.

Результаты четырёх ручных запусков:

1. [`lighthouse`, запуск 3](https://github.com/arina-sotnikova/ai-for-developers-project-387/actions/runs/50244412972), артефакт `opencode-audit-lighthouse-3`: новых задач нет, три находки уже известны — #13, #14 и #15.
2. [`lighthouse`, запуск 4](https://github.com/arina-sotnikova/ai-for-developers-project-387/actions/runs/50244922039), артефакт `opencode-audit-lighthouse-4`: создана задача [#16](https://github.com/arina-sotnikova/ai-for-developers-project-387/issues/16) по оценке скорости ниже 90; находки #13, #14 и #15 уже известны.
3. [`training`, запуск 5](https://github.com/arina-sotnikova/ai-for-developers-project-387/actions/runs/50245835264), артефакт `opencode-audit-training-5`: создана учебная задача [#17](https://github.com/arina-sotnikova/ai-for-developers-project-387/issues/17).
4. [`training`, запуск 6](https://github.com/arina-sotnikova/ai-for-developers-project-387/actions/runs/50246160309), артефакт `opencode-audit-training-6`: новых задач нет, учебная находка уже известна — #17.

**Личные выводы.**

Для работы над последним шагом мне нужно было изучить дополнительные материалы, чтобы разобраться, для чего и как используется lighthouse. Чтение отчетов аудитов тоже не с первого взгляда показалось очевидным, но в целом на выполнение задания каких-то гигантских умственных усилий не потребовалось. Правда, не знаю, хорошо это или плохо :) А что касается настройки работы агентом, то меня, можно сказать, порадовало, что агент быстренько смог все настроить и почти правильно. В настройке воркфлоу пришлось поправить одну вещь: после первого push GitHub не запустил воркфлоу, потому что в одном из шагов был лишний блок `outputs`. Этот блок попал туда из образца, по которому агент собирал воркфлоу. Агент нашёл причину и убрал блок, после второго push все запуски прошли. Остается открытым вопрос, как такие вещи встраивать в большие легаси проекты с большой волокитой в виде бюрократических согласований и процедур доказывания коллегам важность инструментов. Но в целом впечатления, скорее, позитивные.

## Первый проект

Работа над продолжением начата от версии `v0.2.0` первого проекта — коммита [`98433e0`](https://github.com/arina-sotnikova/ai-for-developers-project-386/commit/98433e00c0fc75e5e369362c7f1d92ebb2de79c5) репозитория [arina-sotnikova/ai-for-developers-project-386](https://github.com/arina-sotnikova/ai-for-developers-project-386).

- Спецификация бронирования: [issue #14](https://github.com/arina-sotnikova/ai-for-developers-project-386/issues/14) и [`docs/specs/booking.md`](docs/specs/booking.md).
- Карта решений: [issue #1](https://github.com/arina-sotnikova/ai-for-developers-project-386/issues/1).
- Тикеты решений и исследований: [#2](https://github.com/arina-sotnikova/ai-for-developers-project-386/issues/2), [#3](https://github.com/arina-sotnikova/ai-for-developers-project-386/issues/3), [#4](https://github.com/arina-sotnikova/ai-for-developers-project-386/issues/4), [#5](https://github.com/arina-sotnikova/ai-for-developers-project-386/issues/5), [#6](https://github.com/arina-sotnikova/ai-for-developers-project-386/issues/6), [#7](https://github.com/arina-sotnikova/ai-for-developers-project-386/issues/7), [#8](https://github.com/arina-sotnikova/ai-for-developers-project-386/issues/8), [#9](https://github.com/arina-sotnikova/ai-for-developers-project-386/issues/9), [#10](https://github.com/arina-sotnikova/ai-for-developers-project-386/issues/10), [#11](https://github.com/arina-sotnikova/ai-for-developers-project-386/issues/11), [#12](https://github.com/arina-sotnikova/ai-for-developers-project-386/issues/12), [#13](https://github.com/arina-sotnikova/ai-for-developers-project-386/issues/13).
- Тикеты реализации: [#15](https://github.com/arina-sotnikova/ai-for-developers-project-386/issues/15), [#16](https://github.com/arina-sotnikova/ai-for-developers-project-386/issues/16), [#17](https://github.com/arina-sotnikova/ai-for-developers-project-386/issues/17), [#18](https://github.com/arina-sotnikova/ai-for-developers-project-386/issues/18), [#19](https://github.com/arina-sotnikova/ai-for-developers-project-386/issues/19), [#20](https://github.com/arina-sotnikova/ai-for-developers-project-386/issues/20), [#21](https://github.com/arina-sotnikova/ai-for-developers-project-386/issues/21).
- Решения и словарь: [`docs/adr/`](docs/adr/) и [`GLOSSARY.md`](GLOSSARY.md).
- История релизов: [`CHANGELOG.md`](CHANGELOG.md) и теги старого репозитория.

---

<details>
<summary>Автоматические тесты Хекслета</summary>

Тесты запускаются на каждый коммит. За запуск отвечает файл `.github/workflows/hexlet-check.yml` — не удаляйте и не переименовывайте ни его, ни репозиторий.

</details>

## О Хекслете

[Хекслет](https://ru.hexlet.io/) — школа программирования: авторские программы обучения с практикой, поддержкой наставников и реальными проектами, которые остаются в резюме. Этот репозиторий — один из таких проектов.
