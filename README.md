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
8. На странице `/booking/guest-details` Гость вводит имя в поле «Ваше имя» и email в поле «Email». При уходе из поля или попытке отправить форму под ним показывается сообщение: «Введите имя.», «Введите email.» или «Введите корректный email.». Кнопка «Записаться» видна, но доступна только при заполненном имени и корректном email.
9. После успешной записи Гость переходит на `/booking/confirmation` и видит заголовок «Запись подтверждена» и данные с подписями «Тип встречи», «Дата», «Время», «Имя», «Email»; время показано в часовом поясе устройства. При создании записи сервис ещё раз проверяет, что слот свободен. Если слот занял другой Гость, показывается «Это время уже занято. Выберите другой слот.», имя и email сохраняются. Гость нажимает «Назад», выбирает новый слот на `/booking` и отправляет форму повторно. Созданный слот больше не предлагается другим Гостям.

### Владелец видит запись

10. Владелец открывает список предстоящих встреч на `/owner/meetings`. Порядок записей — от ближайшей к более поздним; для каждой показаны тип встречи, дата, время по часовому поясу Владельца (`Europe/Moscow`) и имя Гостя. Уже начавшиеся записи не показываются. Если предстоящих записей нет, отображается «Предстоящих встреч пока нет.»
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

Ответ появится в том же issue или pull request, а прогон можно посмотреть на странице Actions в воркфлоу [opencode](https://github.com/arina-sotnikova/ai-for-developers-project-387/actions/workflows/opencode.yml). Задание работает не дольше 12 минут; для одного issue или pull request одновременно выполняется не больше одного запуска.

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
