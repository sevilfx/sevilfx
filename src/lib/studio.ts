export const styles = [
  { key: "paper", name: "Свет", color: "#ffffff" },
  { key: "film", name: "Кино", color: "#222222" },
  { key: "linen", name: "Лён", color: "#e3d8c8" },
] as const;

export type StyleKey = (typeof styles)[number]["key"];
export type Kind = "gallery" | "portfolio";
export function styleKey(value: unknown): StyleKey {
  return styles.find(({ key }) => value === key)?.key ?? "paper";
}

export const plans = [
  { id: "free", title: "Старт", max: 100, month: 0, year: 0, summary: "Для первого портфолио" },
  { id: "galleries", title: "Автор", max: 1000, month: 149, year: 1293, summary: "Для регулярных съёмок" },
  { id: "site", title: "Студия", max: 5000, month: 229, year: 1943, summary: "Для больших серий и архивов" },
] as const;

export function getPlan(id: string) {
  return plans.find((v) => v.id === id) ?? plans[0];
}

export const numberLabel = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0");
export const MAX_FILE_SIZE = 15 * 1024 * 1024;
export const uuidPattern = /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i;

export type Frame = {
  id: string;
  name: string;
  src: string;
  thumb: string;
  width: number;
  height: number;
  picked: boolean;
  download?: string;
};

export type Project = {
  id: string;
  title: string;
  clientName: string;
  kind: string;
  theme: string;
  description: string;
  contact: string;
  status: string;
  allowDownloads: boolean;
  photoCount: number;
  coverId: string | null;
  createdAt: string;
};

export type PublishedProject = Pick<
  Project,
  "id" | "title" | "kind" | "theme" | "description" | "contact" | "coverId"
> & {
  author: string;
};

export function toFrame(
  photo: Pick<Frame, "id" | "name" | "picked" | "height" | "width">,
  download = true,
): Frame {
  const src = `/api/photos/${photo.id}`;
  return {
    ...photo,
    src,
    thumb: `${src}?size=thumb`,
    ...(download ? { download: `${src}?download=1` } : {}),
  };
}

export function frameCount(n: number) {
  const unit = n % 10;
  const suffix =
    n % 100 >= 11 && n % 100 <= 14
      ? "кадров"
      : unit === 1
        ? "кадр"
        : unit > 1 && unit < 5
          ? "кадра"
          : "кадров";
  return `${numberLabel(n)} ${suffix}`;
}
