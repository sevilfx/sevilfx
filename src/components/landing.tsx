"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { ArrowRight, ArrowUp, ArrowUpRight, Check, Play, Plus } from "lucide-react";
import { faq, stories } from "@/lib/content";
import { numberLabel, plans } from "@/lib/studio";
import { Brand, Iris, Rays } from "./ui";
import { PhotoArc } from "./photo-arc";
import { Header } from "./header";
import { Demo, Examples, Features } from "./showcase";
import { Dialog } from "./dialog";
import { Support } from "./support";

function Pricing({ signedIn }: { signedIn: boolean }) {
  const [year, setYear] = useState(true);
  return (
    <section className="prices section-space" id="pricing">
      <div className="inner-wrap">
        <div className="section-row">
          <h2 className="section-title">Тарифы</h2>
          <div className="segment" role="group" aria-label="Период оплаты">
            <button type="button" aria-pressed={!year} onClick={() => setYear(false)}>
              Месяц
            </button>
            <button type="button" aria-pressed={year} onClick={() => setYear(true)}>
              Год
            </button>
          </div>
        </div>
        <div className="price-grid">
          {plans.map((plan, i) => (
            <article key={plan.id} className={`plan ${i === 1 ? "plan-accent" : ""}`}>
              <div className="plan-line">
                <h3>{plan.title}</h3>
                {i === 1 && <Iris />}
              </div>
              <p>{plan.summary}</p>
              <div className="plan-value" aria-live="polite">
                <strong>{numberLabel(year ? plan.year : plan.month)} ₽</strong> / {year ? "год" : "месяц"}
              </div>
              <ul>
                <li>
                  <Check />
                  До {numberLabel(plan.max)} фотографий
                </li>
                <li>
                  <Check />
                  Сайты и галереи без ограничений по числу проектов
                </li>
                <li>
                  <Check />
                  Три стиля оформления
                </li>
                <li>
                  <Check />
                  Отбор и передача оригиналов
                </li>
              </ul>
              <Link
                className={`btn ${i === 1 ? "orange-btn" : "ink-btn"}`}
                href={`${signedIn ? "/dashboard" : "/signup"}?plan=${plan.id}`}
                aria-label={`Выбрать тариф «${plan.title}»`}
              >
                {signedIn ? "Выбрать тариф" : i === 0 ? "Начать бесплатно" : "Попробовать"}
                <ArrowRight size={18} />
              </Link>
            </article>
          ))}
        </div>
        <p className="price-note">
          На время раннего доступа все тарифы можно попробовать бесплатно. Без карты и автосписаний.
        </p>
      </div>
    </section>
  );
}

function Journal() {
  const [article, setArticle] = useState<number | null>(null);
  const current = article === null ? null : stories[article];
  return (
    <section className="wrap journal section-space" id="journal">
      <div className="section-row">
        <h2 className="section-title">
          Журнал <em>Sevilfx</em>
        </h2>
      </div>
      <div className="article-grid">
        {stories.map((item, index) => (
          <button className="story-link" onClick={() => setArticle(index)} key={item.title}>
            <span className="post-cover">
              <Image src={item.image} fill alt="" unoptimized />
            </span>
            <span className="post-type">{item.category}</span>
            <strong>
              {item.title}
              <ArrowUpRight />
            </strong>
          </button>
        ))}
      </div>
      {current && (
        <Dialog key={article} title={current.title} className="reading" onClose={() => setArticle(null)}>
          <article>
            <div className="post-cover">
              <Image unoptimized src={current.image} fill alt="" />
            </div>
            <div className="reading-copy">
              <span className="label">
                <Iris /> {current.category}
              </span>
              <h2>{current.title}</h2>
              <p className="lead">{current.lead}</p>
              {current.paragraphs.map(([heading, text]) => (
                <section key={heading}>
                  <h3>{heading}</h3>
                  <p>{text}</p>
                </section>
              ))}
              <button className="text-link" onClick={() => setArticle(((article ?? 0) + 1) % stories.length)}>
                Следующая статья
                <ArrowRight />
              </button>
            </div>
          </article>
        </Dialog>
      )}
    </section>
  );
}

function Questions({ support }: { support: () => void }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section className="inner-wrap questions section-space" id="faq">
      <div>
        <h2 className="section-title">
          Есть <em>вопросы?</em>
        </h2>
        <button className="text-link" type="button" onClick={support}>
          Написать в поддержку
          <ArrowUpRight />
        </button>
      </div>
      <div className="faq-list">
        {faq.map(({ question, answer }, i) => (
          <div className={`faq-row ${i === open ? "open" : ""}`} key={question}>
            <h3>
              <button
                type="button"
                aria-expanded={open === i}
                aria-controls={`answer-${i}`}
                onClick={() => setOpen(i === open ? null : i)}
              >
                {question}
                <Plus size={21} />
              </button>
            </h3>
            <div className="faq-text" id={`answer-${i}`} aria-hidden={open !== i}>
              <div>
                <p>{answer}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function Landing({ signedIn }: { signedIn: boolean }) {
  const [feature, setFeature] = useState(0);
  const [demo, setDemo] = useState(false);
  const [support, setSupport] = useState(false);
  const startHref = signedIn ? "/dashboard" : "/signup";
  const action = signedIn ? "Мои проекты" : "Начать бесплатно";

  useEffect(() => {
    // Keep older bookmarks useful after the change of navigation.
    const followBookmark = () => {
      const hash = window.location.hash.slice(1);
      const targets: Record<string, string> = {
        site: "features",
        galleries: "features",
        services: "journal",
        "gallery-examples": "examples",
        retouch: "features",
      };
      if (Object.hasOwn(targets, hash)) {
        setFeature(hash === "galleries" ? 1 : hash === "retouch" ? 2 : 0);
        document.getElementById(targets[hash])?.scrollIntoView();
      } else if (hash === "support") {
        setSupport(true);
      }
    };
    const id = requestAnimationFrame(followBookmark);
    window.addEventListener("hashchange", followBookmark);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("hashchange", followBookmark);
    };
  }, []);

  return (
    <>
      <Header signedIn={signedIn} onFeature={setFeature} />
      <main>
        <section className="hero" id="top">
          <div className="hero-copy">
            <h1>
              <span className="hero-title">
                Ваши кадры
                <Rays />
              </span>{" "}
              <em>в лучшем свете</em>
            </h1>
            <p>
              Создавайте сайты-портфолио и передавайте съёмки
              <br /> клиентам в красивых онлайн-галереях
            </p>
            <div className="hero-buttons">
              <Link href={startHref} className="btn orange-btn">
                {action}
                <ArrowRight size={21} />
              </Link>
              <button className="btn outline-btn" onClick={() => setDemo(true)}>
                <Play fill="currentColor" />
                Смотреть демо
              </button>
            </div>
          </div>
          <PhotoArc />
        </section>
        <Features active={feature} change={setFeature} />
        <Examples />
        <Pricing signedIn={signedIn} />
        <Journal />
        <Questions support={() => setSupport(true)} />
        <section className="wrap closing section-space">
          <Iris className="closing-mark" />
          <div>
            <h2>
              Время показать
              <br />
              <em>свои кадры</em>
            </h2>
            <Link className="btn ink-btn" href={startHref}>
              {action}
              <ArrowRight size={20} />
            </Link>
          </div>
        </section>
      </main>
      <footer className="wrap footer">
        <div className="footer-top">
          <Brand />
          <nav aria-label="Ссылки в подвале">
            <a href="#features">Возможности</a>
            <a href="#examples">Примеры</a>
            <a href="#pricing">Тарифы</a>
            <a href="#journal">Журнал</a>
            <button type="button" onClick={() => setSupport(true)}>
              Поддержка
            </button>
          </nav>
          <a href="#top" className="icon-button" aria-label="Наверх">
            <ArrowUp size={20} />
          </a>
        </div>
        <div className="footer-bottom">
          <span>© 2026 Sevilfx. Все права защищены.</span>
          <div>
            <Link href="/info#terms">Соглашение</Link>
            <Link href="/info#privacy">Конфиденциальность</Link>
            <Link href="/info#cookies">Cookie</Link>
          </div>
        </div>
      </footer>
      {demo && <Demo startHref={startHref} onClose={() => setDemo(false)} />}
      {support && <Support onClose={() => setSupport(false)} />}
    </>
  );
}
