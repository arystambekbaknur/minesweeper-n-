export type MockAdPlacement = "cities" | "daily" | "post-game" | "pro" | "side-panel";

export type MockAdLink = {
  label: string;
  href: string;
};

export type MockAd = {
  id: string;
  eyebrow: string;
  title: string;
  copy: string;
  links?: MockAdLink[];
};

const mockAds: Record<MockAdPlacement, MockAd[]> = {
  cities: [
    {
      id: "nfactorial-city-leaderboard",
      eyebrow: "Advertisement",
      title: "nFactorial Podcast x Топ города",
      copy: "Пока сравниваешь Алматы, Астану и Шымкент, включи разговоры про стартапы, код и карьеру.",
      links: [
        {
          label: "Podcast",
          href: "https://www.instagram.com/nfactorialpodcast/",
        },
      ],
    },
    {
      id: "nfactorial-school-city",
      eyebrow: "Sponsored",
      title: "Твой город может кодить сильнее",
      copy: "Забрал daily leaderboard? Следующий челлендж - собрать проект и показать его рынку.",
      links: [
        {
          label: "School",
          href: "https://www.instagram.com/nfactorial.school/",
        },
      ],
    },
  ],
  daily: [
    {
      id: "site-pro-daily",
      eyebrow: "Too many ads?",
      title: "Pro за 1000 ₸ навсегда",
      copy: "Один раз купил - реклама исчезает полностью. Плюс скины, расширенная статистика и badge в топе.",
      links: [
        {
          label: "Купить Pro",
          href: "/api/checkout",
        },
      ],
    },
    {
      id: "nfactorial-incubator-daily",
      eyebrow: "Ad break",
      title: "nFactorial Incubator",
      copy: "Решил daily-сапёра? Попробуй режим посложнее: прокачать идею, продукт и код.",
      links: [
        {
          label: "nFactorial",
          href: "https://www.instagram.com/nfactorial.school/",
        },
      ],
    },
    {
      id: "nfactorial-podcast-daily",
      eyebrow: "Listen next",
      title: "nFactorial Podcast",
      copy: "Один daily-забег занимает минуту. Один выпуск может дать идею для следующего проекта.",
      links: [
        {
          label: "Podcast",
          href: "https://www.instagram.com/nfactorialpodcast/",
        },
      ],
    },
  ],
  "post-game": [
    {
      id: "site-pro-post-game",
      eyebrow: "Remove ads",
      title: "1000 ₸ и рекламы больше нет",
      copy: "Lifetime Pro: без навязчивых блоков, скины, свои поля, расширенная аналитика и красивый badge.",
      links: [
        {
          label: "Убрать рекламу",
          href: "/api/checkout",
        },
      ],
    },
    {
      id: "baknur-build-journey",
      eyebrow: "Creator ad",
      title: "Следи за разработкой Minesweeper",
      copy: "Фичи, leaderboard, AI Coach и путь продукта показываю в соцсетях.",
      links: [
        {
          label: "Instagram",
          href: "https://www.instagram.com/itsbaknur/",
        },
        {
          label: "LinkedIn",
          href: "https://www.linkedin.com/in/baknur-arystambek/",
        },
      ],
    },
    {
      id: "post-game-nfactorial",
      eyebrow: "Next challenge",
      title: "Daily cleared. Build something.",
      copy: "После победы в сапёре можно перейти к настоящему челленджу: nFactorial Incubator.",
      links: [
        {
          label: "Incubator",
          href: "https://www.instagram.com/nfactorial.school/",
        },
        {
          label: "Baknur",
          href: "https://www.instagram.com/itsbaknur/",
        },
      ],
    },
  ],
  pro: [
    {
      id: "site-pro-main",
      eyebrow: "Best deal",
      title: "Pro · 1000 ₸ lifetime",
      copy: "Покупка навсегда: без рекламы, больше статистики, скины, свои поля и заметный badge в leaderboard.",
      links: [
        {
          label: "Купить Pro",
          href: "/api/checkout",
        },
      ],
    },
    {
      id: "nfactorial-school-pro",
      eyebrow: "Demo sponsor",
      title: "nFactorial School",
      copy: "Партнёрский слот исчезает после Pro. Пока можно посмотреть образовательный mock sponsor.",
      links: [
        {
          label: "School",
          href: "https://www.instagram.com/nfactorial.school/",
        },
      ],
    },
  ],
  "side-panel": [
    {
      id: "site-pro-side-panel",
      eyebrow: "Stop this ad",
      title: "Купи Pro за 1000 ₸",
      copy: "Навсегда убирает рекламу и открывает плюшки: скины, аналитику, свои поля и Pro badge.",
      links: [
        {
          label: "Купить",
          href: "/api/checkout",
        },
      ],
    },
    {
      id: "baknur-social-side-panel",
      eyebrow: "Follow now",
      title: "Baknur builds in public",
      copy: "Подпишись на апдейты проекта, новые режимы и эксперименты с AI Coach.",
      links: [
        {
          label: "Instagram",
          href: "https://www.instagram.com/itsbaknur/",
        },
        {
          label: "LinkedIn",
          href: "https://www.linkedin.com/in/baknur-arystambek/",
        },
      ],
    },
    {
      id: "side-panel-nfactorial",
      eyebrow: "Do not ignore",
      title: "nFactorial Incubator ждёт",
      copy: "Если можешь читать поле сапёра, сможешь читать рынок. Проверь себя.",
      links: [
        {
          label: "Incubator",
          href: "https://www.instagram.com/nfactorial.school/",
        },
      ],
    },
    {
      id: "side-panel-podcast",
      eyebrow: "Still here?",
      title: "Включи nFactorial Podcast",
      copy: "Фоновый режим для тех, кто любит продукты, стартапы и сильные истории.",
      links: [
        {
          label: "Podcast",
          href: "https://www.instagram.com/nfactorialpodcast/",
        },
      ],
    },
  ],
};

export function getMockAd(placement: MockAdPlacement): MockAd {
  return mockAds[placement][0];
}

export function getMockAds(placement: MockAdPlacement): MockAd[] {
  return mockAds[placement];
}
