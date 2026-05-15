# Mineframe

Современный веб-Сапёр на `Next.js`: классическая логика игры, AI Coach, daily challenge,
городские лидерборды, аккаунты через Supabase, replay, скины, моковая реклама и demo Pro checkout.

Проект сделан как полноценный product demo: в нём есть core gameplay, retention-механики,
социальный слой и понятная монетизация, но без реального списания денег и без настоящих рекламных
сетей.

## Коротко

`Mineframe` превращает обычный Minesweeper в маленький игровой продукт:

- игрок может играть без регистрации и сохранять прогресс локально;
- после входа через Supabase прогресс синхронизируется в облако;
- AI Coach объясняет, почему клетку безопаснее открыть или где стоит поставить флаг;
- Daily Challenge даёт детерминированное daily-поле на текущий день;
- leaderboard показывает топ игроков по городам Казахстана;
- Pro за `1000 ₸ lifetime` убирает mock-рекламу и открывает премиум-возможности;
- checkout полностью демонстрационный: банк не вызывается, деньги не списываются.

## Почему проект интереснее обычного Сапёра

Обычный Minesweeper быстро заканчивается на уровне "поле, таймер, флаги". Здесь вокруг игры
добавлена продуктовая система:

- `AI Coach` помогает новичку понимать логику ходов, а не просто угадывать.
- `Replay` сохраняет действия и позволяет разобрать победу или ошибку.
- `Daily Challenge` создаёт ежедневную задачу с reproducible seed.
- `City Leaderboard` добавляет социальное сравнение: например, "Топ игроков из Алматы".
- `Mock Ads` показывают, как может выглядеть монетизация без AdSense approval.
- `Mock Pro Checkout` демонстрирует покупку Pro без реального платежного провайдера.
- `Supabase Auth + RLS` дают нормальную основу для аккаунтов и облачного профиля.

## Фичи

### Игровое ядро

- Три сложности:
  - `Quick / 02`: 8x8, 10 mines.
  - `Classic / 16`: 16x16, 40 mines.
  - `Expert / 30`: 16x30, 99 mines.
- Первый клик безопасный: мина не появляется на первой открытой клетке.
- Каскадное открытие пустых клеток.
- Флаги через right click / long intent / мобильный режим `Reveal / Flag`.
- Счётчик мин, таймер, количество ходов, статус партии.
- Масштабирование поля.
- Координаты доски: строки `R1`, `R2`, `R3...` и колонки `C1`, `C2`, `C3...`.
- Подсказки клеток в формате `R1 C8`, чтобы пользователь понимал, о какой клетке говорит AI Coach.

### AI Coach

AI Coach не отправляет поле во внешний AI API. Это локальный rule-based tutor, который работает
быстро и бесплатно:

- предлагает безопасную стартовую клетку;
- находит очевидные безопасные клетки;
- находит клетки, которые нужно отметить флагом;
- сравнивает группы соседних клеток и выводит логические ходы;
- показывает вероятностный совет, если 100% логического хода нет;
- предупреждает о противоречиях, когда рядом с числом слишком много флагов;
- подсвечивает целевую клетку на поле;
- может быть включён или выключен пользователем.

Пример подсказки:

```text
R4 C7 можно открыть без риска.
У числа R4 C6 уже отмечены все мины вокруг, значит остальные соседние клетки безопасны.
```

### Daily Challenge

- Каждый день генерируется отдельное daily-поле.
- Генерация основана на UTC-дате и safe-first-click seed.
- При одинаковом стартовом ходе daily-поле воспроизводится одинаково.
- Daily Challenge лучше подходит для leaderboard, потому что поле не случайное для каждого игрока.
- Победа в daily может попасть в городской топ.

### Городской leaderboard

Социальный слой построен вокруг городов:

- игрок выбирает display name и город;
- поддерживаются города Казахстана: Алматы, Астана, Шымкент, Караганда, Актобе, Тараз и другие;
- leaderboard показывает топ по daily challenge;
- сортировка идёт по времени, затем по количеству ходов;
- одна запись на игрока в день, новый лучший результат заменяет старый;
- чтение leaderboard публичное, запись доступна только авторизованному пользователю.

### Аккаунт и cloud sync

- Регистрация и вход через `Supabase Auth`.
- Email/password auth.
- Подтверждение email поддерживается настройками Supabase проекта.
- Локальный прогресс работает даже без аккаунта.
- После входа приложение выбирает более свежий snapshot: local или remote.
- Remote snapshot хранит историю, активную игру, тему, скин, Pro status, AI Coach setting и профиль leaderboard.

Важно: во фронтенд нужны только:

```env
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```

`service_role`, private access token и database password в браузер добавлять нельзя.

### История, replay и статистика

- История последних партий.
- Для партии сохраняются:
  - сложность;
  - исход;
  - время;
  - ходы;
  - количество флагов;
  - footprint поля;
  - replay actions.
- Replay показывает действия по шагам.
- Статистика считает победы, win rate, лучшие времена, среднее время и прогресс.
- Achievements открывают специальные скины.

### Скины

Скины разделены по типам:

| Тип | Скины | Как открыть |
| --- | --- | --- |
| Free | `Forest`, `Classic` | доступны сразу |
| Pro | `Carbon`, `Sunset`, `Paper`, `Signal` | после Pro |
| Achievement | `Rookie`, `Veteran`, `Command`, `Neon Sprint`, `Aurora` | за игровые достижения |

### Mock ads

В проекте нет AdSense и нет реальной рекламной сети. Вместо этого добавлены mock-рекламные слоты,
чтобы показать продуктовую модель:

- реклама в side panel;
- реклама под основным боковым контентом;
- post-game реклама;
- daily challenge реклама;
- city leaderboard реклама;
- Pro upsell-реклама.

Слоты специально сделаны заметными и навязчивыми, потому что задача продукта простая: показать
ценность `Pro`, который убирает рекламу полностью.

Текущие demo sponsors:

- `nFactorial Incubator`;
- `nFactorial School`;
- `nFactorial Podcast`;
- личные ссылки Baknur: Instagram и LinkedIn;
- собственный `Mineframe Pro`.

### Mock Pro checkout

Pro стоит:

```text
1000 ₸ lifetime
```

Что даёт Pro:

- реклама исчезает полностью;
- premium skins;
- расширенная статистика;
- replay/history как premium story;
- custom fields как продуктовая идея;
- Pro badge в leaderboard.

Checkout сделан как demo flow:

- `/api/checkout` редиректит на `/checkout`;
- страница выглядит как Stripe-style checkout;
- можно пройти успешный demo-сценарий;
- можно симулировать отказ оплаты;
- после success локальный snapshot получает `proUnlocked: true`;
- реальные деньги не списываются.

Дисклеймер для пользователей: это тестовый режим. Ваш кошелёк просто смотрит демо и отдыхает.

## Tech Stack

| Слой | Технологии |
| --- | --- |
| Framework | `Next.js 16`, App Router |
| UI | `React 19`, Client Components |
| Language | `TypeScript 5` |
| Styling | `Tailwind CSS 4`, CSS variables, responsive layout |
| Icons | `lucide-react` |
| Backend-as-a-Service | `Supabase Auth`, `Supabase Postgres`, RLS |
| Storage | `localStorage` + remote Supabase snapshot |
| Database migrations | Supabase SQL migrations |
| Tooling | ESLint, TypeScript compiler, Next build |

## Архитектура

Код разделён по ответственности: правила игры, UI, persistence, leaderboard, coach и monetization
живут отдельно.

```text
src/
  app/
    page.tsx
    checkout/page.tsx
    api/checkout/route.ts
    globals.css

  components/
    minesweeper-app.tsx
    checkout/
      mock-payment-form.tsx
    minesweeper/
      app-header.tsx
      game-section.tsx
      replay-section.tsx
      detail-sections.tsx
      ad-slot.tsx
      skins-panel.tsx
      layout/
        account-dialog.tsx
        game-hud.tsx
        game-shell.tsx
        panel-nav.tsx
        side-panel-content.tsx
      ui/
        panel-card.tsx

  lib/
    minesweeper.ts
    coach.ts
    daily.ts
    replay.ts
    storage.ts
    supabase.ts
    leaderboard.ts
    leaderboard-model.ts
    skins.ts
    mock-ads.ts
    sync-policy.ts
    player-insights.ts
    board-view.ts
    game-session.ts
```

### Основные модули

| Файл | Ответственность |
| --- | --- |
| `src/lib/minesweeper.ts` | чистая логика поля: генерация, reveal, flags, win condition |
| `src/lib/coach.ts` | AI Coach: логические правила, risk estimate, target cell |
| `src/lib/daily.ts` | daily date key и seeded random |
| `src/lib/replay.ts` | replay actions и восстановление сценария |
| `src/lib/storage.ts` | local snapshot, нормализация данных, active game snapshot |
| `src/lib/supabase.ts` | Supabase client, auth session mapping, remote snapshot |
| `src/lib/leaderboard.ts` | загрузка и отправка city leaderboard |
| `src/lib/leaderboard-model.ts` | профиль игрока, города, нормализация display name/city |
| `src/lib/skins.ts` | catalog скинов, unlock rules, achievements |
| `src/lib/mock-ads.ts` | demo ads catalog by placement |
| `src/components/minesweeper/*` | UI-композиция игрового продукта |

## Supabase schema

Миграции лежат в `supabase/migrations`.

### `player_snapshots`

Хранит облачный профиль игрока:

- `user_id`;
- `email`;
- `payload jsonb`;
- `updated_at`.

RLS:

- пользователь может читать только свой snapshot;
- пользователь может создавать только свой snapshot;
- пользователь может обновлять только свой snapshot.

### `leaderboard_entries`

Хранит daily leaderboard:

- `user_id`;
- `display_name`;
- `city`;
- `difficulty_id`;
- `game_mode`;
- `challenge_date`;
- `duration_seconds`;
- `moves`;
- `board_footprint`;
- `replay_hash`.

RLS:

- читать leaderboard могут все;
- создавать и обновлять запись может только владелец;
- уникальность: один результат на пользователя, сложность, режим и день;
- если новый результат лучше старого, он заменяет текущий.

## Локальный запуск

```bash
npm install
npm run dev
```

Откройте:

```text
http://localhost:3000
```

## Переменные окружения

Создайте `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Без этих переменных приложение всё равно запускается, но аккаунт, cloud sync и leaderboard будут
недоступны.

## Supabase setup

1. Создайте Supabase project.
2. Включите Email provider в `Authentication -> Providers`.
3. Настройте confirmation behavior в `supabase/config.toml` или Dashboard.
4. Подключите локальный проект к Supabase.
5. Примените migrations.

```bash
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
```

Если Supabase CLI не установлен, SQL можно выполнить вручную через Dashboard -> SQL Editor:

```text
supabase/migrations/20260514162000_init_player_snapshots.sql
supabase/migrations/20260515120000_add_city_leaderboard.sql
```

## Scripts

| Команда | Что делает |
| --- | --- |
| `npm run dev` | запускает Next dev server |
| `npm run build` | собирает production build |
| `npm run start` | запускает production server после build |
| `npm run lint` | запускает ESLint |
| `npx tsc --noEmit` | проверяет TypeScript без сборки |

## Проверка качества

Перед сдачей проекта полезно прогнать:

```bash
npm run lint
npx tsc --noEmit
npm run build
```

## Product decisions

### Почему mock checkout, а не реальная оплата

Stripe не является удобным вариантом для Казахстана в таком demo-проекте, а подключение настоящего
merchant of record провайдера заняло бы больше времени, чем сама продуктовая гипотеза.

Поэтому выбран mock checkout:

- показывает весь UX покупки;
- демонстрирует success/fail states;
- активирует Pro в приложении;
- не требует банковских данных в реальной платёжной системе;
- не списывает деньги;
- подходит для тестового задания и demo review.

Потенциальные реальные провайдеры на будущее:

- `Polar.sh`;
- `Paddle`;
- `Lemon Squeezy`;
- локальные Kaspi/Halyk/freedom интеграции, если нужен Казахстан-first checkout.

### Почему mock ads, а не AdSense

AdSense требует approval, домен, контентную историю и время. Для demo быстрее и честнее показать
собственную рекламную систему:

- ad placements уже есть;
- rotation уже есть;
- Pro removes ads уже есть;
- sponsor links уже есть;
- позже можно заменить catalog на реальную CMS или ad provider.

### Почему city leaderboard

Глобальный leaderboard часто демотивирует: топ быстро захватывают несколько сильных игроков.
Городской leaderboard создаёт более близкое соревнование:

```text
Топ игроков из Алматы
Топ игроков из Астаны
Топ игроков из Шымкента
```

Это понятнее для локальной аудитории и лучше работает как социальная фича.

### Почему AI Coach локальный

Для Minesweeper не нужен дорогой LLM-call на каждый ход. Большую часть полезных советов можно
получить через deterministic logic:

- direct constraints;
- subset comparison;
- remaining mine probability;
- contradiction detection.

Такой coach быстрый, бесплатный и одинаково работает у всех пользователей.

## Что уже сделано

- Core Minesweeper gameplay.
- Clean TypeScript domain modules.
- Responsive game UI.
- Theme support.
- Board coordinates.
- AI Coach with toggle.
- Daily Challenge.
- Replay/history.
- Stats and achievements.
- Skins and unlock rules.
- Supabase Auth.
- Cloud snapshot sync.
- City leaderboard.
- Mock ads.
- Mock Pro checkout.
- Pro removes ads.
- Pro unlock in local snapshot.

## Что сознательно не добавлено

Это не production gambling/payment project, поэтому некоторые вещи специально оставлены за рамками:

- реальное списание денег;
- настоящая интеграция Stripe/Polar/Paddle;
- настоящая рекламная сеть;
- server-side entitlement verification для Pro;
- полноценный anti-cheat для leaderboard;
- admin panel для sponsor campaigns;
- E2E test suite;
- analytics provider;
- PWA/offline install flow.

## Roadmap

Что логично добавить дальше:

- server-verified Pro entitlement;
- real merchant provider для Kazakhstan-friendly checkout;
- weekly tournaments;
- shareable replay links;
- anti-cheat validation через replay hash и board seed;
- sponsor admin dashboard;
- seasonal skins;
- public user profiles;
- PWA mode;
- Playwright E2E tests для auth, daily, checkout и leaderboard.

## Автор и мотивация

Проект написан мной: **Арыстамбек Бакнур**.

Я сделал `Mineframe` не просто как игру, а как маленький продукт: с аккаунтами, cloud sync,
leaderboard, AI Coach, replay, mock-рекламой, mock-monetization и понятной архитектурой.

Очень хочу попасть в **nFactorial Incubator**, потому что хочу расти как builder: быстрее проверять
идеи, сильнее думать о продукте, лучше писать код и создавать проекты, которые можно показывать не
только как учебные задания, но и как настоящие продукты.

## Demo checklist

Для демонстрации проекта:

1. Запустить игру без аккаунта.
2. Сделать несколько ходов и показать AI Coach.
3. Выключить и включить AI Coach.
4. Показать координаты `R# C#`.
5. Завершить партию и открыть replay/history.
6. Зарегистрироваться или войти через Supabase.
7. Настроить город и display name.
8. Сыграть Daily Challenge.
9. Показать city leaderboard.
10. Показать навязчивую mock-рекламу.
11. Перейти в mock checkout.
12. Активировать Pro.
13. Вернуться в игру и показать, что реклама исчезла.

## Credits

Проект собран как учебный product demo вокруг идеи: даже маленькая классическая игра может выглядеть
как настоящий продукт, если добавить retention, социальный слой, monetization story и аккуратную
архитектуру.