import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/onest/wght.css";
import "@fontsource-variable/cormorant-garamond/wght-italic.css";
import "./globals.css";

const title = "Sevilfx — портфолио и онлайн-галереи для фотографов";
const description =
  "Соберите сайт-портфолио, опубликуйте съёмку и получите от клиента список лучших кадров. Всё в одном пространстве Sevilfx.";

export const metadata: Metadata = {
  title: { default: title, template: "%s — Sevilfx" },
  description,
  applicationName: "Sevilfx",
  openGraph: { title, description, type: "website", locale: "ru_RU", siteName: "Sevilfx" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#fbfaf7" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
