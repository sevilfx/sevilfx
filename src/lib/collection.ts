import type { Frame, Kind, StyleKey } from "./studio";

const titles = {
  sol: "Солнечный портрет",
  motion: "Танец в алом платье",
  silence: "Белая лошадь",
  tide: "Атлантический берег",
  bloom: "Маки на свету",
  alps: "Лето в Доломитах",
  vow: "Свадьба у моря",
  shore: "Ветер на побережье",
  analog: "Плёночная камера",
};

export type ImageKey = keyof typeof titles;

const palettes: Record<ImageKey, [string, string, string]> = {
  sol: ["#F6D365", "#FDA085", "#5C3A21"],
  motion: ["#D4145A", "#FBB03B", "#FFF5F5"],
  silence: ["#E0EAFC", "#CFDEF3", "#2C3E50"],
  tide: ["#2193B0", "#6DD5ED", "#FFFFFF"],
  bloom: ["#FF5F6D", "#FFC371", "#4A151B"],
  alps: ["#56AB2F", "#A8E063", "#1B3B14"],
  vow: ["#EECDA3", "#EF629F", "#3D1E26"],
  shore: ["#4CA1AF", "#C4E0E5", "#1A363D"],
  analog: ["#3E5151", "#DECBA4", "#F9F6F0"],
};

function makeArtPoster(key: ImageKey): string {
  const [c1, c2, text] = palettes[key];
  const title = titles[key];
  const svg = `<svg xmlns="http://w3.org" width="912" height="1136" viewBox="0 0 912 1136">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="100%" stop-color="${c2}"/>
      </linearGradient>
    </defs>
    <rect width="912" height="1136" fill="url(#g)"/>
    <circle cx="456" cy="520" r="240" fill="${text}" fill-opacity="0.08"/>
    <text x="50%" y="88%" text-anchor="middle" fill="${text}" font-family="Georgia, serif" font-size="38" letter-spacing="2" opacity="0.85">${title}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const photoPath = (key: ImageKey) => makeArtPoster(key);

export function picture(key: ImageKey): Frame {
  const wide = key === "shore" || key === "analog";
  return {
    id: key,
    src: photoPath(key),
    thumb: photoPath(key),
    name: titles[key],
    width: wide ? 1248 : 912,
    height: wide ? 832 : 1136,
    picked: false,
  };
}

export const series = (["sol", "motion", "silence", "tide", "bloom", "alps", "vow"] as const).map(picture);

export type Example = {
  id: string;
  theme: StyleKey;
  kind: Kind;
  title: string;
  author: string;
  description: string;
  cover: ImageKey;
  images: ImageKey[];
};

export const examples: Example[] = [
  {
    id: "demo-light",
    theme: "paper",
    kind: "gallery",
    title: "Анна и Лев",
    author: "Соня Белова",
    description: "Один день на берегу Средиземного моря",
    cover: "vow",
    images: ["vow", "bloom", "shore", "tide", "sol", "silence"],
  },
  {
    id: "demo-cinema",
    theme: "film",
    kind: "gallery",
    title: "В движении",
    author: "Яна Ларина",
    description: "Танец, силуэт и цвет",
    cover: "motion",
    images: ["motion", "sol", "bloom", "silence", "tide", "shore"],
  },
  {
    id: "demo-linen",
    theme: "linen",
    kind: "gallery",
    title: "Выше облаков",
    author: "Макс Сергеев",
    description: "Путевые заметки. От гор до океана",
    cover: "alps",
    images: ["alps", "silence", "tide", "bloom", "shore", "analog"],
  },
  {
    id: "demo-atelier",
    theme: "paper",
    kind: "portfolio",
    title: "Нина Ланская",
    author: "Нина Ланская",
    description:
      "Снимаю людей и места, в которых они остаются собой. Работаю с героями, естественным светом и ветром.",
    cover: "shore",
    images: ["shore", "alps", "sol", "bloom", "tide", "silence", "vow"],
  },
  {
    id: "demo-noir",
    theme: "film",
    kind: "portfolio",
    title: "Мира Фокс",
    author: "Мира Фокс",
    description: "Портреты и съёмки для независимых марок. Между студийной постановкой и живым кадром.",
    cover: "silence",
    images: ["silence", "motion", "sol", "analog", "shore", "vow", "tide"],
  },
  {
    id: "demo-sun",
    theme: "linen",
    kind: "portfolio",
    title: "Алиса Орлова",
    author: "Алиса Орлова",
    description: "Портретный фотограф. Люблю зерно плёнки, синие тени и длинные летние вечера.",
    cover: "sol",
    images: ["sol", "bloom", "analog", "motion", "alps", "shore", "vow"],
  },
];

export const features = [
  {
    id: "site",
    title: "Сайт-портфолио",
    caption: "Соберите свои лучшие работы",
    text: "Выберите оформление, добавьте снимки и короткий рассказ о себе. У вас появится свой сайт с контактами без единой строки кода.",
    demo: "demo-atelier",
  },
  {
    id: "galleries",
    title: "Клиентские галереи",
    caption: "Передайте съёмку одной ссылкой",
    text: "Дайте серии имя и выберите обложку. Отправьте клиенту ссылку на галерею, где удобно смотреть кадры и скачивать оригиналы без регистрации.",
    demo: "demo-light",
  },
  {
    id: "selection",
    title: "Отбор фотографий",
    caption: "Узнайте, какие кадры понравились",
    text: "Клиент отмечает любимые кадры сердечком. Откройте список в кабинете и скопируйте имена файлов для ретуши — без скриншотов и переписки.",
    demo: "demo-cinema",
  },
];
