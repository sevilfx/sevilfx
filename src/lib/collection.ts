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

const base = "https://wikimedia.org";

const photoUrls: Record<ImageKey, string> = {
  sol: base + "Woman_enjoying_a_sunny_day_outdoors.jpg?width=900",
  motion: base + "Flamenco_dancer_3467.jpg?width=900",
  silence: base + "White_horse_portrait.jpg?width=900",
  tide: base + "Waves_on_Ocean_Coast.jpg?width=900",
  bloom: base + "Poppies_in_a_field.jpg?width=900",
  alps: base + "Tre_Cime_di_Lavaredo_from_west.jpg?width=900",
  vow: base + "Wedding_couple_on_the_beach.jpg?width=900",
  shore: base + "Porto_Covo_January_2014-10a.jpg?width=1200",
  analog: base + "Zenit-E_with_Helios-44-2.jpg?width=1200",
};

export const photoPath = (key: ImageKey) => photoUrls[key];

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
