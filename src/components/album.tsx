"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowDown, ArrowLeft, ArrowUp, ArrowUpRight, Download, Heart, Link2 } from "lucide-react";
import { copyText, patch } from "@/lib/client";
import { frameCount, styles, type Frame, type PublishedProject } from "@/lib/studio";
import { consentKey, saveValue, useStoredValue } from "@/lib/browser-storage";
import { Lightbox } from "./lightbox";
import { Brand } from "./ui";

type Props = { project: PublishedProject; initialFrames: Frame[]; mode: "published" | "preview" | "demo" };

function decodePicks(serialized: string | null): string[] {
  if (!serialized) return [];
  try {
    const ids = JSON.parse(serialized);
    return Array.isArray(ids) ? ids : [];
  } catch {
    return [];
  }
}

export default function Album({ project, initialFrames, mode }: Props) {
  const [items, setFrames] = useState(initialFrames);
  const [onlyLikes, setOnlyLikes] = useState(false);
  const [slide, setSlide] = useState<{ idx: number; ids: string[] } | null>(null);
  const [toast, setToast] = useState("");
  const pending = useRef(new Set<string>());
  const portfolio = project.kind === "portfolio";
  const demo = mode === "demo";
  const store = `sevilfx-picks-${project.id}`;
  const remember = useStoredValue(demo ? consentKey : null) === "accepted";
  const saved = useStoredValue(remember ? store : null);
  const ids = decodePicks(saved);
  const frames = remember ? items.map((item) => ({ ...item, picked: ids.includes(item.id) })) : items;
  const selected = frames.filter((frame) => frame.picked);
  const photos = onlyLikes ? selected : frames;
  const cover = frames.find((frame) => frame.id === project.coverId) ?? frames[0];
  const isOwner = mode === "preview";
  const style = styles.find((s) => s.key === project.theme) ?? styles[0];

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(""), 3400);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  async function pick(id: string) {
    if (pending.current.has(id)) return;
    const frame = frames.find((item) => item.id === id);
    if (!frame) return;
    const picked = !frame.picked;
    function change(flag: boolean) {
      setFrames((photos) => photos.map((item) => (item.id === id ? { ...item, picked: flag } : item)));
    }
    if (remember) {
      const next = frames
        .filter((photo) => (photo.id === id ? picked : photo.picked))
        .map((photo) => photo.id);
      if (!saveValue(store, JSON.stringify(next))) setToast("Нет доступа к хранилищу браузера.");
      return;
    }
    change(picked);
    if (demo) return;
    pending.current.add(id);
    try {
      await patch(`/api/photos/${id}`, { picked });
    } catch {
      change(!picked);
      setToast("Не удалось сохранить выбор. Повторите попытку.");
    } finally {
      pending.current.delete(id);
    }
  }
  async function share() {
    const ok = await copyText(window.location.href.split("#")[0]);
    setToast(ok ? "Ссылка скопирована" : "Скопируйте ссылку из адресной строки");
  }

  const pickOnly = () => {
    setOnlyLikes(true);
    document.getElementById("frames")?.scrollIntoView();
  };
  return (
    <main className={`album theme-${style.key}`} id="album">
      {mode !== "published" && (
        <div className="preview-toolbar">
          <Link href={demo ? "/#examples" : `/dashboard/${project.id}`}>
            <ArrowLeft size={17} />
            {demo ? "Все примеры" : "В редактор"}
          </Link>
          <span>{demo ? `Демо · ${style.name}` : "Предпросмотр · Только для вас"}</span>
          {demo && (
            <Link href={`/signup?new=${project.kind}&theme=${style.key}`}>
              Выбрать стиль
              <ArrowUpRight size={16} />
            </Link>
          )}
        </div>
      )}
      <header className="album-header wrap">
        <span className="album-author">{portfolio ? "Портфолио" : project.author}</span>
        <div>
          {portfolio ? (
            <a href="#frames">
              Работы <ArrowDown size={16} />
            </a>
          ) : (
            <button aria-label="Показать избранные" onClick={pickOnly}>
              <Heart size={18} fill={selected.length ? "currentColor" : "none"} /> {selected.length}
            </button>
          )}
          {portfolio && project.contact && (
            <a href={`mailto:${project.contact}`}>
              Связаться <ArrowUpRight size={15} />
            </a>
          )}
          {!isOwner && (
            <button
              onClick={share}
              className="icon-button"
              aria-label="Скопировать ссылку"
              title="Скопировать ссылку"
            >
              <Link2 size={19} />
            </button>
          )}
        </div>
      </header>
      {cover ? (
        <>
          {portfolio ? (
            <section className="portfolio-intro wrap">
              <div>
                <h1>{project.title}</h1>
                {project.description && <p>{project.description}</p>}
                {project.contact && (
                  <a className="contact-label" href={`mailto:${project.contact}`}>
                    {project.contact}
                    <ArrowUpRight size={18} />
                  </a>
                )}
              </div>
              <div className="portfolio-cover">
                <Image alt={cover.name} fill src={cover.src} priority unoptimized />
              </div>
            </section>
          ) : (
            <section className="album-cover wrap">
              <Image unoptimized priority src={cover.src} fill alt={cover.name} />
              <div className="album-caption">
                <h1>{project.title}</h1>
                <a className="icon-button" href="#frames" aria-label="К фотографиям">
                  <ArrowDown />
                </a>
              </div>
            </section>
          )}
          {!portfolio && project.description && <p className="album-description">{project.description}</p>}
          <section className="album-pictures wrap" id="frames">
            <div className="album-pictures-title">
              <h2>
                {portfolio ? "Работы" : onlyLikes ? "Избранное" : "Фотографии"}
                <span>{photos.length}</span>
              </h2>
              {!portfolio && (
                <button
                  className="album-switch"
                  aria-pressed={onlyLikes}
                  onClick={() => setOnlyLikes(!onlyLikes)}
                >
                  {onlyLikes ? (
                    "Все кадры"
                  ) : (
                    <>
                      <Heart size={17} />
                      Избранное · {selected.length}
                    </>
                  )}
                </button>
              )}
            </div>
            {!portfolio && (
              <p className="pick-note">
                {demo
                  ? "Попробуйте отметить кадры сердечком. В этом примере выбор видите только вы."
                  : "Отметьте понравившиеся кадры сердечком. Этот отбор виден фотографу и всем, у кого есть ссылка."}
              </p>
            )}
            {!photos.length && (
              <div className="album-empty">
                <Heart />
                <h2>Пока нет отметок</h2>
                <button className="underlink" onClick={() => setOnlyLikes(false)}>
                  Показать все снимки
                </button>
              </div>
            )}
            <div className="client-grid">
              {photos.map((frame, idx) => (
                <article key={frame.id} className="client-photo">
                  <button
                    className="client-photo-img"
                    onClick={() => setSlide({ idx, ids: photos.map((p) => p.id) })}
                    aria-label={`Увеличить: ${frame.name}`}
                  >
                    <Image
                      unoptimized
                      alt={frame.name}
                      src={frame.thumb}
                      width={frame.width}
                      height={frame.height}
                    />
                  </button>
                  {!portfolio && (
                    <div className="client-actions">
                      {frame.download && (
                        <a
                          href={frame.download}
                          download
                          aria-label={`Скачать ${frame.name}`}
                          title="Скачать оригинал"
                        >
                          <Download size={19} />
                        </a>
                      )}
                      <button
                        onClick={() => pick(frame.id)}
                        aria-pressed={frame.picked}
                        aria-label={`В избранное: ${frame.name}`}
                      >
                        <Heart size={19} fill={frame.picked ? "currentColor" : "none"} />
                      </button>
                    </div>
                  )}
                </article>
              ))}
            </div>
          </section>
          <div className="album-info wrap">
            <span>{portfolio ? project.title : `${project.author} · ${frameCount(frames.length)}`}</span>
            {project.contact && (
              <a className="contact-label" href={`mailto:${project.contact}`}>
                Связаться
                <ArrowUpRight size={18} />
              </a>
            )}
          </div>
        </>
      ) : (
        <div className="album-empty">
          <h1>{project.title}</h1>
          <p>Здесь появятся фотографии.</p>
        </div>
      )}
      <footer className="album-bottom wrap">
        <Brand />
        <a href="#album" aria-label="Наверх" className="icon-button">
          <ArrowUp size={19} />
        </a>
      </footer>
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
      {slide && (
        <Lightbox
          start={slide.idx}
          frames={frames.filter((frame) => slide.ids.includes(frame.id))}
          onClose={() => setSlide(null)}
          onPick={portfolio ? undefined : pick}
        />
      )}
    </main>
  );
}
