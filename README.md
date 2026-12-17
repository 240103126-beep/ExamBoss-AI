# Learnly

Учёба как приключение: RU / KZ / EN. Cloudflare Worker + D1, интерфейс без фреймворка.

## Реализовано

- Накопительный урон: обычные враги имеют 60 HP, босс — 100 HP.
- Три различных врага в каждой локации, четыре локации с разными палитрами и врагами.
- Новая локация открывается после победы над боссом; результат проверяет сервер.
- Монеты за победу над врагом: 6 / 8 / 14. За отдельный правильный ответ монет нет.
- 12 героев (90–780 монет за платных), 5 питомцев, эликсир, защитный оберег, ауры профиля.
- Интервальные карточки, спринт с серверным таймером, повторение ошибок, сопоставление.
- Серия учебных дней: 6 монет за день, 25 за каждый седьмой день. Граница дня — UTC.
- Регистрация и вход по логину/паролю: PBKDF2, индивидуальная соль, HttpOnly cookie,
  серверные сессии, ограничение попыток входа, проверка Origin, разделение данных игроков.
- Прежний профиль ChatGPT можно продолжить или связать при первой регистрации.
- Друзья по коду, статус онлайн, приглашения и дуэли: одинаковые вопросы и 120 секунд.
  Победа даёт 12 монет, максимум три награды за день; экипировка не влияет на дуэли.
- PDF с текстовым слоем, DOCX, TXT, MD: чтение в браузере, максимум 10 МБ / 60 000 символов.
- Раздел наставника с быстрыми учебными запросами.

## Требует подключения

- OPENAI_API_KEY отсутствует: генерация вопросов и ИИ-наставник отключены.
  Существующая серверная интеграция Responses API сохранена; демо-вопросы не являются ИИ.
  Настройку ключа продолжать через навык OpenAI Developers после подтверждения владельца.
- Владелец разрешил публичную регистрацию по ссылке. Собственные данные требуют
  продуктовой сессии Learnly; сайт не должен открывать личные лекции другим игрокам.
- Покупка монет и Learnly Plus представлены недоступным экраном кошелька:
  платежи не принимаются. Предварительные цены: 100 монет — 490 ₸;
  300 — 1 290 ₸; 1 000 — 2 990 ₸; Plus — 1 990 ₸/месяц. Требуют утверждения владельцем.
  Для внедрения нужен выбранный платёжный провайдер, аккаунт продавца, валюта и цены,
  подтверждённые сервером платежи/webhook и управление подписками.
- Старый бинарный DOC и сканы PDF без текста требуют конвертации/OCR.
- Подтверждение контактов по SMS/email требует отдельного сервиса отправки. Восстановление работает по резервному коду.

## Разработка

Требуется Node 25+ для локального QA-адаптера (`node:sqlite`).

```sh
npm ci
npm run build
node scripts/test.mjs
npm run validate
node scripts/local-server.mjs
```

Локально: http://127.0.0.1:8765. QA-адаптер добавляет тестовую ChatGPT-идентичность
`local-qa-user`, но продуктовые сессии и пароли проверяются настоящим серверным кодом.
Данные локального сервера по умолчанию в памяти. STUDYQUEST_DB задаёт SQLite-файл.
Не использовать этот адаптер для production; публикуется dist/server/index.js.

## Файлы

- web/app.js — исходный интерфейс и базовые переводы.
- web/learnly.js — расширения Learnly: интерфейс боя, режимы, магазин, вход, документы.
- worker/backend.js — API профиля, лекций, существующая ИИ-интеграция.
- worker/learnly-core.js — игровые правила, аккаунты, сессии, награды, инвентарь.
- worker/duels.js — соревнования, таймеры, атомарные ответы и выплаты.
- drizzle/ — последовательные миграции. Применённые миграции не менять.
- scripts/assemble.mjs — встраивает интерфейс и библиотеки PDF.js/Mammoth в Worker.
- .openai/hosting.json — привязка существующего сайта и D1 (без секретов).

PDF.js и Mammoth поставляются из npm с собственными лицензиями.
Секреты хранить только в среде сервера; .env* и .dev.vars* исключены из Git.

## Проверки

Серверные интеграционные тесты используют настоящую SQLite и проверяют регистрацию,
пароли, cookie, CSRF, накопительный HP, последовательность врагов, смену локаций,
экономику, повторные запросы, ежедневную награду, предметы, интервалы карточек,
повторение ошибок, сопоставление, таймер, дуэли, награды и изоляцию аккаунтов.
В браузере проверены 60 → 40 → 20 HP, смена слизня на волка и награда 6 монет,
сопоставление, PDF/DOCX и мобильный магазин. Реальные ИИ и платежи не тестировались.

## Learning Studio update (current behavior supersedes the earlier notes)

- 18 original illustrated heroes, 10 illustrated pets, 24 opponents in 8 locations.
- Exact 5/10/15/20 question generation and session selection; demo bank now has
  20 questions in each language. Questions are never presented as AI-generated
  unless the provider actually produced them.
- The owner chose Gemini 3.1 Flash-Lite (free API tier). AI_PROVIDER=gemini;
  GEMINI_API_KEY must be configured as a server secret. No paid-provider fallback.
  Free-tier quotas and Google's data-use terms apply.
- An OpenAI key was securely created, but a live request returned billing_not_active.
  It is not used while Gemini is selected. Secrets are excluded from Git and archives.
- Structured generation validation, bounded AI requests, deck/run translation caches,
  progress-preserving language changes and explicit provider error handling.
- Know / Don't know / Show answer cards, post-session mistake review and targeted retry.
- Other learning modes award 3-12 coins per completed session, up to three rewarded
  sessions per mode per day. Duplicate requests cannot mint extra rewards.
- Backpack: buy during play, heal, block a mistake, eliminate distractors or add time.
- Registration password confirmation, show/hide password, hashed recovery codes,
  account recovery, password changes and revocation of old sessions.
  Email is not collected; recovery uses the saved recovery code.
- Daily streak uses the profile timezone. Daily target: 10 answers.
- Focus timer: 5/15/25 minutes; it does not award idle coins.
- Added web/art.js, web/studio.js, worker/studio.js and worker/demo-bank.js.
- Integration tests use real SQLite plus an explicit mocked Gemini response for schema,
  translations, caching and quota failures. Live Gemini needs its own configured key.
- Browser QA verified new art, 5-card session, 10-coin completion reward, mistake review,
  RU-to-EN question change and in-battle elixir purchase/use restoring 80 to 100 HP.

## Study Garden update

Learnly now includes 20 cute heroes, 12 companions, 36 opponents and 12 illustrated locations. Source artwork and exact built-in ImageGen prompts are in `assets/source` and `assets/cute/prompts.json`. Runtime images are optimized WebP atlases with preserved transparency.

- Cards keep Show answer visible; Know / Don't know work before reveal.
- Mistake completion is stored per account and deck. Correctly reviewed questions leave the pending set; future errors reopen them.
- Matching respects the selected 5/10/15/20 count, serves rounds of four, removes correct pairs and explains their meaning.
- Focus sessions include the owned lecture, hideable reading material and server-saved private notes.
- Timetable records are private to the account, reject overlapping time slots, show free time from 08:00–22:00 and support restoring removed events.
- Study tips, a rolling seven-day learning goal, animated sakura/rain/leaves auras and reduced-motion support are included.
- New rewards: 5-question adventure 5 coins, 10 questions 9, 15 questions 13, 20 questions 18; coins only on opponent defeat. Other completed practice modes give 1–6 coins, capped at three rewarded sessions per mode per day. Daily reward 3, every seventh streak day 12; duel wins 6 with a daily cap of three. Existing balances and purchases are preserved.

Set `AI_PROVIDER=gemini`, `GEMINI_MODEL=gemini-3.1-flash-lite` and server-only `GEMINI_API_KEY`. Real generation and tutoring were verified against Gemini. Free provider quotas can still return a rate limit; lecture drafts stay in the form. Never commit `.env.local` or API keys.

Run `npm run build`, `node scripts/test.mjs` and `node scripts/validate-artifact.mjs`. The test suite uses an explicit mock only for repeatable provider error/schema checks; those checks are separate from the real browser Gemini smoke test.

## Planner and focus update

- The hero catalogue defaults to ascending price and supports descending order. Atlas viewports isolate the ranger/wolf from neighbouring fragments and retain the mage hat and phoenix wing.
- A shared account-saved study topic is available throughout learning. The session launcher lets learners choose a lecture/deck, mode and valid question count before starting. Focus, tutoring, timetable events and duel invitations use the same topic selection. Tutor conversations stay separate per topic.
- The planner has day/week views, date navigation, kind filters, editable events, comments, adjustable day boundaries and calculated free slots. Edits use revisions; writes and restorations check overlaps atomically. Removed events remain recoverable.
- Focus sessions have a study goal, 5/15/25/45-minute durations, server-saved pause/resume, history, a five-minute break, readable passages, hide-to-recall and automatically saved private notes. The timer continues across reloads. Focus time does not award idle coins.
- After 12 locations / 36 opponents the journey shows its finale, then starts the next numbered round. Questions are shuffled on later rounds, with the same rewards and preserved account progress. Completing an older parallel run cannot skip the next location.

Validation includes SQLite-backed API integration checks, ownership/revision/overlap cases, focus clock and pause recovery, full-round progression, browser topic-to-question checks, editing a real local schedule event, restoring paused focus and notes after reload, the final-location victory screen, mobile layout and sprite inspection. Named QA data stays outside the source checkout.

## Profile and contact registration update

- Registration accepts a phone number or email and a password (10–128 characters), with password confirmation and an 18+ confirmation. Existing usernames keep working. Contacts are explicitly unverified: no SMS/email sender is configured.
- Profile includes nickname, optional date of birth, private bio, timezone, friend code, six free hero avatars and custom photos. Photos are cropped in the browser to a 512px JPEG; the server stores them in private R2 storage. Only the owner and added friends may fetch them.
- Contact changes require the current password. Duplicate normalized contacts are rejected. Recovery uses a hashed reserve code; changing/recovering a password revokes earlier sessions.
- Migration 0005 only adds schema and preserves existing accounts, wallets, heroes, lectures and notes. Profile/contact/avatar revisions protect concurrent updates.
- Local QA R2 files use STUDYQUEST_BUCKET; production requires the BUCKET binding in .openai/hosting.json. Never publish local QA database files or uploads.
- Run `node scripts/test-upgrade.mjs` in addition to the integration suite to check migration of legacy accounts. Browser QA covers saved profile fields after reload, presets, photo crop/upload and mobile layout.

## Entry, library and progress clarity

- Signed-out users see a dedicated illustrated forest entry screen with language selection and no app navigation. Motion respects reduced-motion preferences; login, registration, recovery and password visibility keep their existing handlers.
- My lectures has owned-material counts, instant title search, clear empty/no-match states and a separate demo section. The session launcher still chooses the selected lecture and valid question count.
- Removed the global topic bar from library, progress, friends and study tips. It remains where it selects actual learning material.
- Progress explains XP, displays the next 100-XP level threshold and summarizes all learning. XP is never spent; coins pay for purchases.
- Owner explicitly retained the 18+ requirement and Gemini integration after reviewing the provider's age terms. Payments remain disabled; no merchant account is configured.

Browser validation: registration method/language switching with nickname preservation, existing password login, library filtering/empty results, selected lecture in the session launcher, XP explanation and level meter, responsive entry layout. Existing integration and migration-upgrade tests pass.

## Auras and companion help

- Sakura, leaves and rain now use a pointer-transparent full-page layer, including mobile layouts where the sidebar profile is hidden. Owned aura selection applies immediately; the effects switch controls the layer. Reduced-motion mode keeps a static effect and shows an explanation in the shop. Animated aura cards offer previews.
- All pets have the same learning assistance: equip before starting an adventure, then use Companion help once per battle to eliminate one wrong answer. The remaining options must still include a wrong answer; true/false and already narrowed questions cannot consume help. No consumables or coins are spent. No help in sprints, flashcards or duels.
- The server snapshots the equipped pet per run and checks run ownership, current question index, inventory ownership and an atomic combat revision. Switching pets cannot reset the allowance. Shop descriptions explain the ability.
- Validation: integration checks for recipient/run ownership, once-only help, correct-answer preservation, invalid modes and two-option questions; browser checks for actual elimination/disabled repeat, Sakura/leaves animation transforms, effects switch and 390px full-width mobile aura.
