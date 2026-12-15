StudyQuest

Учебная игра: лекции, тесты с монстрами и боссом, карточки, 6 героев,
серверные монеты и XP, друзья по коду, прогресс, RU / KZ / EN.

Статус этой версии
- Вход в опубликованную версию через ChatGPT (Sites identity).
- Отдельного логина/пароля нет: Sites управляет авторизацией.
- По умолчанию сайт приватный: доступен только владельцу.
- ИИ интеграция подготовлена, но требует OPENAI_API_KEY на сервере.
- Файлы: TXT и MD либо вставка текста; PDF/DOCX напрямую не разбираются.
- Вложения и ответы из исходной общей переписки были недоступны.
- Скины пока представлены шестью визуально различными героями.

Структура
web/ — интерфейс и переводы
worker/backend.js — сервер, D1, Responses API
worker/index.js — собранный Worker с интерфейсом
.openai/hosting.json — Sites и D1 binding
drizzle/ — схема базы
scripts/build.sh — сборка
scripts/test.mjs — тесты серверных сценариев
scripts/local-server.mjs — локальная проверка с тестовым профилем, Node 25+

Сборка и тесты
bash scripts/build.sh
node scripts/test.mjs
node scripts/validate-artifact.mjs

Локальная проверка (не production, тестовый пользователь)
node scripts/local-server.mjs
Открыть http://127.0.0.1:8765
Данные локального сервера по умолчанию хранятся в памяти до перезапуска.
При необходимости задать STUDYQUEST_DB как путь к файлу SQLite.

ИИ
Подключить OpenAI Developers и настроить серверный секрет OPENAI_API_KEY.
OPENAI_MODEL необязателен. Текущий default: gpt-4.1-mini.
Ключ не должен попадать в web/, исходники или браузер.
API: https://developers.openai.com/api/reference/resources/responses/methods/create
При отсутствии ключа UI явно сообщает, что ИИ не подключён.
В демонстрационном наборе вопросы заранее подготовлены; это не ИИ-генерация.
