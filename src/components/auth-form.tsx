"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ArrowRight, ArrowUpRight, Eye, EyeOff } from "lucide-react";
import { Brand } from "./ui";
import { getPlan } from "@/lib/studio";

type Props = { mode: "signup" | "login"; query: string; plan?: string };

export default function AuthForm({ mode, query, plan = "free" }: Props) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [show, setShow] = useState(false);
  const signup = mode === "signup";

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...fields, plan }),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error || "Проверьте введённые данные");
        setLoading(false);
        return;
      }
      router.replace(`/dashboard${query}`);
      router.refresh();
    } catch {
      setError("Не удалось подключиться. Попробуйте ещё раз.");
      setLoading(false);
    }
  }

  return (
    <main className="auth-shell">
      <section className="auth-pane">
        <div className="auth-head">
          <Brand />
        </div>
        <div className="auth-form">
          <h1>
            {signup ? (
              <>
                Создать <em>аккаунт</em>
              </>
            ) : (
              <>
                Вход в <em>Sevilfx</em>
              </>
            )}
          </h1>
          <p className="form-copy">
            {!signup
              ? "С возвращением! Ваши проекты ждут вас."
              : plan === "free"
                ? "Начните бесплатно. Без привязки карты."
                : `Тариф «${getPlan(plan).title}» · Сейчас без оплаты`}
          </p>
          <form className="form-stack" onSubmit={submit}>
            {signup && (
              <label className="field">
                Ваше имя
                <input
                  name="name"
                  autoComplete="name"
                  required
                  minLength={2}
                  maxLength={80}
                  placeholder="Имя и фамилия"
                />
              </label>
            )}
            <label className="field">
              Электронная почта
              <input
                name="email"
                type="email"
                autoComplete="email"
                required
                maxLength={254}
                placeholder="you@example.com"
              />
            </label>
            <div className="field">
              <label htmlFor="password">Пароль</label>
              <div className="password-field">
                <input
                  name="password"
                  id="password"
                  type={show ? "text" : "password"}
                  autoComplete={signup ? "new-password" : "current-password"}
                  required
                  minLength={6}
                  maxLength={256}
                  placeholder={signup ? "Не менее 6 символов" : "Введите пароль"}
                />
                <button
                  type="button"
                  onClick={() => setShow((s) => !s)}
                  aria-label={show ? "Скрыть пароль" : "Показать пароль"}
                >
                  {show ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>
            {signup && (
              <label className="check-label">
                <input type="checkbox" required />
                <span>
                  Я принимаю{" "}
                  <Link href="/info#terms" target="_blank">
                    условия использования
                  </Link>{" "}
                  и{" "}
                  <Link href="/info#privacy" target="_blank">
                    политику конфиденциальности
                  </Link>
                </span>
              </label>
            )}
            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
            <button className="btn orange-btn" type="submit" disabled={loading}>
              {loading ? "Подождите…" : signup ? "Создать аккаунт" : "Войти"}
              <ArrowRight size={19} />
            </button>
          </form>
          <p className="auth-switch">
            {signup ? "Уже есть аккаунт?" : "Нет аккаунта?"}{" "}
            <Link href={`${signup ? "/login" : "/signup"}${query}`}>
              {signup ? "Войти" : "Зарегистрироваться"}
            </Link>
          </p>
        </div>
        <div className="auth-bottom">
          <span>© 2026 Sevilfx</span>
          <Link href="/#support">Нужна помощь?</Link>
        </div>
      </section>
      <aside className={`auth-art ${signup ? "coast" : "mountains"}`}>
        <Image fill priority unoptimized src={signup ? "/series/shore.jpg" : "/series/alps.jpg"} alt="" />
        <Link href={signup ? "/g/demo-atelier" : "/g/demo-linen"}>
          <span>{signup ? "Портфолио" : "Галерея"}</span>
          <strong className="serif">{signup ? "Нина Ланская" : "Выше облаков"}</strong>
          <span className="icon-button">
            <ArrowUpRight />
          </span>
        </Link>
      </aside>
    </main>
  );
}
