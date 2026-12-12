"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  Link2,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
} from "lucide-react";
import { examples, features, photoPath, type ImageKey } from "@/lib/collection";
import { styles, type Kind } from "@/lib/studio";
import { Brand, Iris } from "./ui";
import { Dialog } from "./dialog";

const sheet: ImageKey[] = ["sol", "silence", "motion", "tide", "shore", "bloom"];
const album: ImageKey[] = ["shore", "vow", "bloom"];

function Scene({ index }: { index: number }) {
  return (
    <div className="scene" key={index} aria-hidden="true">
      {index === 0 && (
        <div className="screen-folio">
          <Image unoptimized src={photoPath("shore")} alt="" fill />
          <div className="screen-bar">
            <b>Нина Ланская</b>
            <span>Портфолио　　Обо мне　　Контакты</span>
          </div>
          <div className="screen-caption">
            <div>
              <span>Серия № 01</span>
              <strong className="serif">Ветер у моря</strong>
            </div>
            <ArrowUpRight />
          </div>
        </div>
      )}
      {index === 1 && (
        <div className="screen-album">
          <div className="screen-bar">
            <b>Соня Белова</b>
            <div>
              <Heart />
              <Link2 />
            </div>
          </div>
          <strong className="serif">Анна и Лев</strong>
          <div className="scene-photos">
            {album.map((key) => (
              <span key={key}>
                <Image unoptimized src={photoPath(key)} fill alt="" />
              </span>
            ))}
          </div>
          <div className="scene-toast">
            <span>
              <Check />
            </span>
            Ссылка скопирована
          </div>
        </div>
      )}
      {index === 2 && (
        <div className="screen-proof">
          <div className="screen-bar">
            <b>В движении</b>
            <div>
              6 кадров <Heart />
            </div>
          </div>
          <div className="scene-photos">
            {sheet.map((key, i) => (
              <span key={key}>
                <Image unoptimized src={photoPath(key)} alt="" fill />
                <Heart className={i === 0 || i === 2 ? "heart-on" : ""} />
              </span>
            ))}
          </div>
          <div className="scene-toast">
            <span>
              <Heart fill="currentColor" />
            </span>
            Выбрано 2 кадра
          </div>
        </div>
      )}
    </div>
  );
}

export function Features({ active, change }: { active: number; change: (i: number) => void }) {
  return (
    <section className="inner-wrap features section-space" id="features">
      <div className="features-left">
        <span className="label">
          <Iris />
          Возможности
        </span>
        <h2 className="section-title">
          Всё в <em>фокусе</em>
        </h2>
        <div className="feature-list">
          {features.map((feature, i) => (
            <div className={`feature-line ${i === active ? "open" : ""}`} key={feature.id}>
              <h3>
                <button
                  type="button"
                  onClick={() => change(i)}
                  aria-expanded={i === active}
                  aria-disabled={i === active}
                  aria-controls={`about-${feature.id}`}
                >
                  {feature.title} {i === active ? <Minus /> : <Plus />}
                </button>
              </h3>
              <div className="feature-desc" id={`about-${feature.id}`} inert={i !== active}>
                <div>
                  <p>{feature.text}</p>
                  <Link className="text-link" href={`/g/${feature.demo}`}>
                    Открыть пример <ArrowUpRight size={17} />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <Link
        className={`show-window tone-${active}`}
        href={`/g/${features[active].demo}`}
        aria-label={`Посмотреть пример: ${features[active].title}`}
      >
        <div className="screen-browser">
          <div className="browser-bar">
            <i />
            <i />
            <i />
          </div>
          <Scene index={active} />
        </div>
      </Link>
    </section>
  );
}

const slide = 6200;
const duration = features.length * slide;
const seconds = (n: number) => `0:${String(Math.floor(n / 1000)).padStart(2, "0")}`;

export function Demo({ onClose, startHref }: { onClose: () => void; startHref: string }) {
  const [time, setTime] = useState(0);
  const [play, setPlay] = useState(true);
  const finished = time >= duration;
  const current = Math.min(features.length - 1, Math.floor(time / slide));
  useEffect(() => {
    if (!play || finished) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setTime((t) => Math.min(duration, t + 100));
    }, 100);
    return () => clearInterval(timer);
  }, [play, finished]);

  const togglePlayback = () => {
    if (finished) {
      setTime(0);
      setPlay(true);
    } else setPlay(!play);
  };
  return (
    <Dialog
      className={`demo-dialog ${play && !finished ? "" : "paused"}`}
      title="Демонстрация Sevilfx"
      onClose={onClose}
    >
      <div className="demo-top">
        <Brand />
        <span>Обзор платформы</span>
      </div>
      <button
        className="demo-stage"
        onClick={togglePlayback}
        aria-label={play && !finished ? "Остановить демо" : "Запустить демо"}
      >
        <Scene index={current} />
        {!play && !finished && (
          <span className="demo-pause">
            <Play fill="currentColor" />
          </span>
        )}
        {finished && (
          <span className="demo-pause">
            <RotateCcw />
          </span>
        )}
      </button>
      <div className="demo-heading" aria-live="polite">
        <div>
          <small>0{current + 1} / 03</small>
          <h2>{features[current].title}</h2>
          <p>{features[current].caption}</p>
        </div>
        <Link className="btn ink-btn small-btn" href={startHref}>
          Начать <ArrowRight size={16} />
        </Link>
      </div>
      <div className="demo-controls">
        <button
          aria-label="Предыдущий раздел"
          onClick={() => setTime(Math.max(0, (current - 1) * slide))}
          disabled={!current}
        >
          <ChevronLeft size={18} />
        </button>
        <button onClick={togglePlayback} aria-label={finished ? "Повторить" : play ? "Пауза" : "Продолжить"}>
          {finished ? (
            <RotateCcw size={16} />
          ) : play ? (
            <Pause size={16} fill="currentColor" />
          ) : (
            <Play size={16} fill="currentColor" />
          )}
        </button>
        <button
          aria-label="Следующий раздел"
          onClick={() => setTime(Math.min(duration, (current + 1) * slide))}
          disabled={finished}
        >
          <ChevronRight size={18} />
        </button>
        <input
          aria-label="Позиция демонстрации"
          type="range"
          value={time}
          onChange={(e) => setTime(Number(e.target.value))}
          min="0"
          max={duration}
          step="100"
        />
        <span>
          {seconds(time)} / {seconds(duration)}
        </span>
      </div>
    </Dialog>
  );
}

export function Examples() {
  const [kind, setKind] = useState<Kind>("gallery");
  return (
    <section className="wrap examples section-space" id="examples">
      <div className="section-row">
        <h2 className="section-title">
          Примеры <em>работ</em>
        </h2>
        <div className="segment" role="group" aria-label="Тип примера">
          <button aria-pressed={kind === "gallery"} onClick={() => setKind("gallery")}>
            Галереи
          </button>
          <button aria-pressed={kind === "portfolio"} onClick={() => setKind("portfolio")}>
            Портфолио
          </button>
        </div>
      </div>
      <div className="example-grid">
        {examples
          .filter((item) => item.kind === kind)
          .map((item) => (
            <Link key={item.id} href={`/g/${item.id}`} className={`sample sample-${item.theme}`}>
              <div className="sample-art">
                <Image src={photoPath(item.cover)} alt="" unoptimized fill />
                <div>
                  <span>{kind === "gallery" ? "Коллекция" : "Фотограф"}</span>
                  <strong>{item.title}</strong>
                </div>
              </div>
              <div className="sample-name">
                {styles.find((style) => style.key === item.theme)?.name}
                <ArrowUpRight size={22} />
              </div>
            </Link>
          ))}
      </div>
    </section>
  );
}
