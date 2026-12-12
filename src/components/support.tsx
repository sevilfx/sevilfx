"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ArrowRight, Check } from "lucide-react";
import { Dialog } from "./dialog";
import { Iris } from "./ui";

export function Support({ onClose }: { onClose: () => void }) {
  const [state, setState] = useState<"idle" | "loading" | "sent">("idle");
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setError("");
    setState("loading");
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(data)),
      });
      if (!response.ok) throw new Error((await response.json()).error || "Не удалось отправить сообщение");
      setState("sent");
    } catch (err) {
      setError(
        err instanceof Error && !(err instanceof TypeError)
          ? err.message
          : "Проверьте подключение и попробуйте ещё раз.",
      );
      setState("idle");
    }
  }
  return (
    <Dialog title="Написать в поддержку" onClose={onClose} dismiss={state !== "loading"}>
      {state === "sent" ? (
        <>
          <span className="status-icon">
            <Check />
          </span>
          <h2>Сообщение принято</h2>
          <p>Спасибо! Мы сохранили ваш вопрос и адрес для ответа в службе поддержки Sevilfx.</p>
          <div className="form-stack">
            <button className="btn ink-btn" onClick={onClose}>
              Готово
            </button>
          </div>
        </>
      ) : (
        <>
          <span className="label">
            <Iris />
            Поддержка
          </span>
          <h2>Чем помочь?</h2>
          <p>Опишите вопрос и оставьте почту для ответа.</p>
          <form className="form-stack" onSubmit={submit}>
            <label className="field">
              Ваше имя
              <input
                name="name"
                autoComplete="name"
                required
                minLength={2}
                maxLength={80}
                placeholder="Имя"
              />
            </label>
            <label className="field">
              Электронная почта
              <input
                name="email"
                type="email"
                required
                maxLength={254}
                autoComplete="email"
                placeholder="you@example.com"
              />
            </label>
            <label className="field">
              Сообщение
              <textarea
                name="message"
                rows={3}
                required
                minLength={3}
                maxLength={3000}
                placeholder="Расскажите подробнее"
              />
            </label>
            <div className="check-label">
              {" "}
              <span>
                Отправляя сообщение, вы соглашаетесь с{" "}
                <Link href="/info#privacy" target="_blank">
                  условиями обработки данных
                </Link>
                .
              </span>
            </div>
            {error && (
              <div role="alert" className="error">
                {error}
              </div>
            )}
            <button className="btn orange-btn" disabled={state === "loading"}>
              {state === "loading" ? "Отправляем…" : "Отправить"}
              <ArrowRight size={19} />
            </button>
          </form>
        </>
      )}
    </Dialog>
  );
}
