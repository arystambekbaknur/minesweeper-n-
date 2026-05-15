# Mineframe

`Mineframe` — это современный веб-Сапёр, сделанный не просто как игра, а как маленький продукт:
с AI Coach, daily challenge, Battle Mode, городским leaderboard, аккаунтами, replay, скинами,
mock-рекламой и demo Pro checkout.

Проект написан мной: **Арыстамбек Бакнур**. Я очень хочу попасть в **nFactorial Incubator**,
потому что хочу расти как builder: быстрее проверять идеи, лучше думать о продукте и делать проекты,
которые выглядят не как учебные задания, а как настоящие продукты.

## Что я сделал

Я взял классическую игру Minesweeper и превратил её в product demo:

- полноценная игра в Сапёр с тремя сложностями;
- безопасный первый клик;
- AI Coach, который объясняет ходы и подсвечивает клетки;
- Daily Challenge с seeded-полем;
- Battle Mode через challenge link;
- городской leaderboard: например, топ игроков из Алматы;
- регистрация и вход через Supabase;
- cloud sync прогресса;
- история партий и replay;
- достижения и unlockable skins;
- реклама с nFactorial/Baknur sponsor slots;
- Pro checkout за `1000 ₸ lifetime`;
- Pro убирает рекламу и открывает premium-фичи.

## Для кого

Проект для людей, которые любят короткие skill-based игры, но хотят больше смысла, чем просто
открывать клетки:

- новичкам помогает AI Coach;
- опытным игрокам интересны daily, battle и leaderboard;
- друзьям можно отправить battle link и сравнить результат;
- локальной аудитории ближе city leaderboard по городам Казахстана.

## Почему это ценно

Обычный Сапёр быстро заканчивается на уровне "таймер + поле". В `Mineframe` есть продуктовая петля:

```text
Играй -> учись через AI Coach -> соревнуйся в daily/battle -> попадай в leaderboard -> открывай скины
```

Это делает игру более удерживающей:

- AI Coach снижает порог входа;
- Daily Challenge возвращает пользователя каждый день;
- Battle Mode добавляет социальное распространение через ссылки;
- City leaderboard делает соревнование ближе и понятнее;
- Replay помогает разбирать ошибки;
- skins и achievements дают прогресс;
- Pro показывает понятную monetization story.

## Почему идея продать продукт сильная

Я не стал делать просто "ещё одну игру". Я добавил модель, которую можно объяснить как бизнес:

`Free`:

- полная базовая игра;
- AI Coach;
- daily challenge;
- leaderboard;
- replay/history;
- реклама.

`Pro · 1000 ₸ lifetime`:

- реклама исчезает навсегда;
- premium skins;
- расширенная статистика;
- custom fields как future feature;
- Pro badge в leaderboard.

Оплата пока mock-only: деньги не списываются. Это осознанное решение для demo: я показываю весь UX
покупки, ценность Pro и продуктовую логику, не тратя время на реальные платежи, Stripe/Polar approval
и юридические детали.

## Где здесь креативность

Креативность проекта не в том, что я просто сделал Сапёр. Креативность в том, что я упаковал маленькую
игру как настоящий продукт:

- AI Coach превращает игру в обучение;
- Battle link превращает одиночную игру в social challenge;
- city leaderboard делает проект локальным и ближе Казахстану;
- mock ads показывают, зачем пользователю покупать Pro;
- Pro за `1000 ₸ lifetime` выглядит реалистично для маленькой casual game;
- nFactorial sponsor slots связывают проект с контекстом incubator.

## Tech Stack

| Слой | Технологии |
| --- | --- |
| Frontend | `Next.js 16`, `React 19`, `TypeScript` |
| Styling | `Tailwind CSS 4`, CSS variables |
| Icons | `lucide-react` |
| Auth / DB | `Supabase Auth`, `Supabase Postgres`, RLS |
| Storage | `localStorage` + cloud snapshot |
| Product logic | AI Coach, Battle seed, Daily seed, Replay, Leaderboard |

## Главные фичи

### AI Coach

Локальный rule-based tutor. Он не вызывает внешний AI API, а сам анализирует поле:

- ищет безопасные клетки;
- предлагает флаги;
- предупреждает о противоречиях;
- показывает вероятность риска;
- объясняет ход понятным текстом.

### Daily Challenge

Каждый день игрок получает seeded-челлендж. Это создаёт повод возвращаться в игру и сравнивать
результаты.

### Battle Mode

Игрок создаёт ссылку, например:

```text
/?battle=classic.abc12345
```

Друг открывает ссылку и играет то же поле. Победитель определяется по времени и ходам. Это даёт
социальную механику без сложного real-time multiplayer.

### City Leaderboard

Игрок выбирает город и ник. После daily win результат может попасть в топ города. Это делает
соревнование более локальным:

```text
Топ игроков из Алматы
Топ игроков из Астаны
Топ игроков из Шымкента
```

### Mock monetization

В проекте есть mock ads и demo checkout. Это не настоящая реклама и не настоящая оплата, но оно
показывает, как продукт может зарабатывать:

- sponsor slots;
- Pro upsell;
- payment success/fail states;
- отключение рекламы после Pro.

## Как запустить

```bash
npm install
npm run dev
```

Открыть:

```text
http://localhost:3000
```

## Env

Для Supabase:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_SITE_URL=https://your-project.vercel.app
```

`NEXT_PUBLIC_SITE_URL` нужен, чтобы email confirmation после деплоя не возвращал пользователя на
localhost.

## Проверка

```bash
npm run lint
npx tsc --noEmit
npm run build
```

## Supabase

Миграции лежат здесь:

```text
supabase/migrations
```

Применить:

```bash
supabase db push
```

В Supabase Auth после деплоя нужно добавить production URL:

```text
Site URL:
https://your-project.vercel.app

Redirect URLs:
http://localhost:3000/**
https://your-project.vercel.app/**
```

## Demo flow

1. Запустить игру.
2. Показать AI Coach.
3. Сыграть Daily Challenge.
4. Создать Battle link.
5. Показать leaderboard по городу.
6. Показать replay/history.
7. Показать mock-рекламу.
8. Купить mock Pro за `1000 ₸`.
9. Вернуться и показать, что реклама исчезла.

## Итог

`Mineframe` показывает, что даже простую классическую игру можно превратить в продукт: добавить
обучение, social loop, leaderboard, retention, monetization и аккуратную архитектуру.

Это мой способ показать, что я умею не только писать код, но и думать как builder.
