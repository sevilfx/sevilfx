"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Download, Heart } from "lucide-react";
import type { Frame } from "@/lib/studio";
import { Dialog } from "./dialog";

export function Lightbox({
  frames,
  start,
  onClose,
  onPick,
}: {
  frames: Frame[];
  start: number;
  onClose: () => void;
  onPick?: (id: string) => void;
}) {
  const [index, setIndex] = useState(start);
  const gesture = useRef<[number, number] | null>(null);
  const move = useCallback(
    (amount: number) => {
      setIndex((old) => (old + amount + frames.length) % frames.length);
    },
    [frames.length],
  );
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") move(1);
      if (event.key === "ArrowLeft") move(-1);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [move]);

  const frame = frames[index];
  if (!frame) return null;
  return (
    <Dialog className="lightbox" title="Просмотр фотографий" onClose={onClose}>
      <div className="lightbox-top">
        <span aria-live="polite">
          {index + 1} <span>/</span> {frames.length}
        </span>
        <div>
          {onPick && (
            <button
              className="icon-button"
              onClick={() => onPick(frame.id)}
              aria-label="В избранное"
              aria-pressed={frame.picked}
            >
              <Heart size={22} fill={frame.picked ? "currentColor" : "none"} />
            </button>
          )}
          {frame.download && (
            <a className="icon-button" aria-label="Скачать оригинал" download href={frame.download}>
              <Download size={22} />
            </a>
          )}
        </div>
      </div>
      <div
        className="lightbox-picture"
        onTouchStart={(e) => {
          gesture.current = [e.touches[0].clientX, e.touches[0].clientY];
        }}
        onTouchEnd={(e) => {
          if (!gesture.current) return;
          const dx = gesture.current[0] - e.changedTouches[0].clientX;
          const dy = gesture.current[1] - e.changedTouches[0].clientY;
          if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 1 : -1);
          gesture.current = null;
        }}
      >
        <Image
          unoptimized
          key={frame.src}
          src={frame.src}
          alt={frame.name}
          fill
          loading="eager"
          draggable={false}
        />
      </div>
      {frames.length > 1 && (
        <>
          <button
            type="button"
            className="icon-button lightbox-back"
            aria-label="Предыдущий кадр"
            onClick={() => move(-1)}
          >
            <ChevronLeft />
          </button>
          <button
            type="button"
            className="icon-button lightbox-next"
            aria-label="Следующий кадр"
            onClick={() => move(1)}
          >
            <ChevronRight />
          </button>
        </>
      )}
      <div className="lightbox-name">{frame.name}</div>
    </Dialog>
  );
}
