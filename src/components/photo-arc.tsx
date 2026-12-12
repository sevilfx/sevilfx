"use client";

import Image from "next/image";
import { useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { ArrowLeft, ArrowRight, Maximize2 } from "lucide-react";
import { series } from "@/lib/collection";
import { Lightbox } from "./lightbox";

function wrap(n: number) {
  return ((n % series.length) + series.length) % series.length;
}

export function PhotoArc() {
  const [current, setCurrent] = useState(0);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; distance: number; width: number; pointer: number } | null>(null);
  const moved = useRef(false);

  const down = (e: PointerEvent<HTMLButtonElement>) => {
    if (!e.isPrimary || e.button !== 0) return;
    moved.current = false;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, distance: 0, width: e.currentTarget.offsetWidth, pointer: e.pointerId };
  };
  const move = (e: PointerEvent<HTMLButtonElement>) => {
    const active = drag.current;
    if (!active || active.pointer !== e.pointerId || !track.current) return;
    const delta = e.clientX - active.x;
    if (Math.abs(delta) < 5 && !moved.current) return;
    moved.current = true;
    active.distance = Math.min(1.05, Math.max(-1.05, delta / active.width));
    track.current.classList.add("is-dragging");
    track.current.style.setProperty("--drag", String(active.distance));
  };
  function finish(e: PointerEvent<HTMLButtonElement>) {
    const active = drag.current;
    if (!active || active.pointer !== e.pointerId) return;
    if (Math.abs(active.distance) > 0.16 && e.type !== "pointercancel") {
      setCurrent((n) => n - Math.sign(active.distance));
    }
    track.current?.classList.remove("is-dragging");
    track.current?.style.removeProperty("--drag");
    drag.current = null;
  }

  return (
    <div
      className="arc"
      aria-label="Фотолента"
      aria-roledescription="Карусель"
      role="region"
      onKeyDown={(e) => {
        if (lightbox !== null) return;
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          setCurrent((n) => n + (e.key === "ArrowRight" ? 1 : -1));
          if (e.target instanceof Element && e.target.matches(".arc-slot")) {
            requestAnimationFrame(() =>
              track.current
                ?.querySelector<HTMLButtonElement>(".arc-slot.center")
                ?.focus({ preventScroll: true }),
            );
          }
        }
      }}
    >
      <div className="arc-deck" ref={track}>
        {Array.from({ length: 9 }, (_, item) => {
          const position = item - 4;
          const i = wrap(current + position);
          const photo = series[i];
          const offscreen = Math.abs(position) > 3;
          return (
            <button
              type="button"
              key={current + position}
              style={{ "--pos": position } as CSSProperties}
              className={`arc-slot${position === 0 ? " center" : ""}`}
              aria-hidden={offscreen}
              tabIndex={position === 0 ? 0 : -1}
              aria-label={`Открыть: ${photo.name}`}
              onPointerDown={down}
              onPointerMove={move}
              onPointerUp={finish}
              onPointerCancel={finish}
              onClick={(e) => {
                if (e.detail === 0 || !moved.current) setLightbox(i);
              }}
            >
              <span className="arc-frame">
                <Image
                  src={photo.src}
                  alt={photo.name}
                  fill
                  unoptimized
                  loading={offscreen ? "lazy" : "eager"}
                  draggable={false}
                />
                <span className="arc-zoom">
                  <Maximize2 size={17} />
                </span>
              </span>
            </button>
          );
        })}
      </div>
      <div className="arc-controls">
        <button
          type="button"
          className="icon-button"
          aria-label="Прокрутить ленту назад"
          onClick={() => setCurrent((v) => v - 1)}
        >
          <ArrowLeft size={19} />
        </button>
        <div aria-live="polite" className="arc-index">
          <span className="sr-only">{series[wrap(current)].name}</span>
          {series.map((item, i) => (
            <i key={item.id} className={i === wrap(current) ? "on" : ""} />
          ))}
        </div>
        <button
          type="button"
          className="icon-button"
          aria-label="Прокрутить ленту вперёд"
          onClick={() => setCurrent((v) => v + 1)}
        >
          <ArrowRight size={19} />
        </button>
      </div>
      {lightbox !== null && <Lightbox frames={series} start={lightbox} onClose={() => setLightbox(null)} />}
    </div>
  );
}
