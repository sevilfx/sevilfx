"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronDown, Heart, Images, LayoutTemplate, Menu, X } from "lucide-react";
import { features } from "@/lib/collection";
import { Brand } from "./ui";

const links = [
  ["Примеры", "examples"],
  ["Тарифы", "pricing"],
  ["Журнал", "journal"],
];
const symbols = [LayoutTemplate, Images, Heart];

export function Header({ signedIn, onFeature }: { signedIn: boolean; onFeature: (index: number) => void }) {
  const [dropdown, setDropdown] = useState(false);
  const [menu, setMenu] = useState(false);
  const holder = useRef<HTMLDivElement>(null);
  const header = useRef<HTMLElement>(null);
  const close = () => {
    setMenu(false);
    setDropdown(false);
  };
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    const outside = (e: PointerEvent) => {
      if (!holder.current?.contains(e.target as Node)) setDropdown(false);
    };
    const scroll = () => header.current?.classList.toggle("has-scroll", window.scrollY > 24);
    scroll();
    window.addEventListener("keydown", key);
    window.addEventListener("pointerdown", outside);
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("pointerdown", outside);
      window.removeEventListener("scroll", scroll);
    };
  }, []);
  useEffect(() => {
    if (!menu) return;
    const reset = () => {
      if (window.innerWidth > 900) setMenu(false);
    };
    window.addEventListener("resize", reset);
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("resize", reset);
    };
  }, [menu]);

  return (
    <header ref={header} className={`main-header ${menu ? "is-open" : ""}`}>
      <div className="wrap header-row">
        <div onClick={close} className="header-brand">
          <Brand />
        </div>
        <nav className="primary-nav" aria-label="Главное меню">
          <div
            className="feature-nav"
            ref={holder}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) setDropdown(false);
            }}
          >
            <button type="button" aria-expanded={dropdown} onClick={() => setDropdown(!dropdown)}>
              Возможности
              <ChevronDown size={16} />
            </button>
            {dropdown && (
              <div className="nav-sheet">
                {features.map((item, i) => {
                  const Symbol = symbols[i];
                  return (
                    <a
                      href="#features"
                      key={item.id}
                      onClick={() => {
                        onFeature(i);
                        close();
                      }}
                    >
                      <Symbol size={20} />
                      <span>
                        {item.title}
                        <small>{item.caption}</small>
                      </span>
                    </a>
                  );
                })}
              </div>
            )}
          </div>
          {links.map(([text, id]) => (
            <a href={`#${id}`} key={id} onClick={close}>
              {text}
            </a>
          ))}
        </nav>
        <div className="header-cta">
          {!signedIn && (
            <Link className="sign-in" href="/login">
              Войти
            </Link>
          )}
          <Link className="btn ink-btn" href={signedIn ? "/dashboard" : "/signup"}>
            {signedIn ? "Мои проекты" : "Регистрация"}
          </Link>
          <button
            type="button"
            aria-label={menu ? "Закрыть меню" : "Открыть меню"}
            className="nav-toggle icon-button"
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      {menu && (
        <div className="mobile-sheet">
          <nav className="wrap" aria-label="Разделы сайта">
            {[["Возможности", "features"], ...links, ["Вопросы и ответы", "faq"]].map(([label, id]) => (
              <a href={`#${id}`} key={id} onClick={close}>
                {label}
                <ArrowRight />
              </a>
            ))}
            <Link href={signedIn ? "/dashboard" : "/login"} onClick={close}>
              {signedIn ? "Личный кабинет" : "Войти"}
              <ArrowRight />
            </Link>
            <Link
              href={signedIn ? "/dashboard?new=gallery" : "/signup"}
              className="btn orange-btn"
              onClick={close}
            >
              {signedIn ? "Создать галерею" : "Начать бесплатно"}
              <ArrowRight size={20} />
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
