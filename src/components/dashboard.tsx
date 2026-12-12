"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  ImagePlus,
  LifeBuoy,
  LogOut,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import type { SafeUser } from "@/lib/auth";
import {
  frameCount,
  getPlan,
  numberLabel,
  plans,
  type Kind,
  type Project,
  type StyleKey,
} from "@/lib/studio";
import { Brand, Iris } from "./ui";
import { Dialog } from "./dialog";
import { Support } from "./support";
import { StylePicker } from "./project-design";

function NewProject({
  initialKind,
  initialTheme,
  close,
}: {
  initialKind: Kind;
  initialTheme: StyleKey;
  close: () => void;
}) {
  const [kind, setKind] = useState<Kind>(initialKind);
  const [theme, setTheme] = useState(initialTheme);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const router = useRouter();
  const gallery = kind === "gallery";
  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, theme, kind }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error);
        setSaving(false);
        return;
      }
      router.push(`/dashboard/${data.project.id}`);
    } catch {
      setError("Не удалось создать проект. Проверьте соединение.");
      setSaving(false);
    }
  }
  return (
    <Dialog title="Создать проект" onClose={close} dismiss={!saving}>
      <span className="label">
        <Iris />
        Новый проект
      </span>
      <h2>{gallery ? "Создать галерею" : "Создать портфолио"}</h2>
      <form onSubmit={create} className="form-stack">
        <div className="segment" role="group" aria-label="Тип проекта">
          <button type="button" aria-pressed={gallery} onClick={() => setKind("gallery")}>
            Галерея
          </button>
          <button type="button" aria-pressed={!gallery} onClick={() => setKind("portfolio")}>
            Сайт-портфолио
          </button>
        </div>
        <label className="field">
          {gallery ? "Название галереи" : "Имя или название студии"}
          <input
            name="title"
            required
            minLength={2}
            maxLength={100}
            placeholder={gallery ? "Например, Анна и Лев" : "Например, Ирина Мирова"}
          />
        </label>
        {gallery && (
          <label className="field">
            Имя клиента
            <input name="clientName" maxLength={100} placeholder="Необязательно, видно только вам" />
          </label>
        )}
        <StylePicker value={theme} onChange={setTheme} />
        {error && (
          <div className="error" role="alert">
            {error}
          </div>
        )}
        <button className="btn orange-btn" type="submit" disabled={saving}>
          {saving ? "Создаём…" : gallery ? "Создать галерею" : "Создать портфолио"}
          <ArrowRight size={19} />
        </button>
      </form>
    </Dialog>
  );
}

function PlanPicker({
  selected,
  current,
  count,
  close,
}: {
  selected: string;
  current: string;
  count: number;
  close: () => void;
}) {
  const router = useRouter();
  const [choice, choose] = useState(getPlan(selected).id);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function update() {
    if (choice === current) return close();
    setBusy(true);
    try {
      const res = await fetch("/api/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: choice }),
      });
      if (!res.ok) {
        setError((await res.json()).error);
        setBusy(false);
        return;
      }
      router.refresh();
      close();
    } catch {
      setError("Не удалось обновить тариф");
      setBusy(false);
    }
  }
  return (
    <Dialog title="Мой тариф" onClose={close} dismiss={!busy}>
      <span className="label">
        <Iris />
        Ранний доступ
      </span>
      <h2>Мой тариф</h2>
      <p>На этапе раннего доступа меняйте лимит без оплаты. Сейчас загружено: {frameCount(count)}.</p>
      <div className="plan-choices">
        {plans.map((plan) => (
          <button
            type="button"
            key={plan.id}
            aria-pressed={choice === plan.id}
            onClick={() => choose(plan.id)}
            disabled={plan.max < count}
          >
            <span>
              {plan.title} {plan.id === current && <small>Сейчас</small>}
            </span>{" "}
            <span>{numberLabel(plan.max)} фото</span>
          </button>
        ))}
      </div>
      {error && (
        <div className="error" role="alert">
          {error}
        </div>
      )}
      <button className="btn orange-btn" onClick={update} disabled={busy || getPlan(choice).max < count}>
        {busy ? "Сохраняем…" : current === choice ? "Готово" : "Сменить тариф"}
      </button>
    </Dialog>
  );
}

const filters = { all: "Все", gallery: "Галереи", portfolio: "Портфолио" };

type DashboardProps = { user: SafeUser; projects: Project[]; intent?: Kind; theme: StyleKey; plan?: string };

export default function Dashboard({ user, projects, intent, theme, plan }: DashboardProps) {
  const router = useRouter();
  const [menu, setMenu] = useState(false);
  const [dialog, setDialog] = useState<"plan" | "project" | "support" | null>(
    intent ? "project" : plan ? "plan" : null,
  );
  const [filter, setFilter] = useState<keyof typeof filters>("all");
  const [search, setSearch] = useState("");
  const [remove, setRemove] = useState<Project | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState("");
  const [newKind, setNewKind] = useState<Kind>(intent ?? "gallery");
  const total = projects.reduce((n, project) => n + project.photoCount, 0);
  const activePlan = getPlan(user.plan);
  const visible = projects.filter(
    (p) =>
      (filter === "all" || p.kind === filter) &&
      `${p.title} ${p.clientName}`.toLowerCase().includes(search.trim().toLowerCase()),
  );
  const close = () => setDialog(null);
  const openProject = (kind: Kind) => {
    setNewKind(kind);
    setDialog("project");
  };

  useEffect(() => {
    if (intent || plan) window.history.replaceState(null, "", "/dashboard");
  }, [intent, plan]);

  async function logout() {
    const res = await fetch("/api/auth/logout", { method: "POST" }).catch(() => null);
    if (res?.ok) window.location.replace("/");
    else setFailed("Не удалось завершить сеанс. Повторите попытку.");
  }
  async function confirmDelete() {
    if (!remove || busy) return;
    setBusy(true);
    setFailed("");
    const response = await fetch(`/api/projects/${remove.id}`, { method: "DELETE" }).catch(() => null);
    if (response?.ok) {
      setRemove(null);
      router.refresh();
    } else setFailed("Проект не удалён. Проверьте соединение.");
    setBusy(false);
  }

  return (
    <div className="wrap desk-page">
      <header className="desk-top">
        <Brand />
        <nav>
          <Link href="/#examples">Примеры</Link>
          <button type="button" onClick={() => setDialog("support")}>
            Поддержка
          </button>
        </nav>
        <div
          className="account"
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) setMenu(false);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") setMenu(false);
          }}
        >
          <button
            className="account-trigger"
            aria-expanded={menu}
            aria-label="Меню профиля"
            onClick={() => setMenu(!menu)}
          >
            <span>{user.name.charAt(0).toUpperCase()}</span>
            <b>{user.name}</b>
            <ChevronDown size={16} />
          </button>
          {menu && (
            <div className="account-menu">
              <strong>{user.name}</strong>
              <p>{user.email}</p>
              <button
                onClick={() => {
                  setMenu(false);
                  setDialog("plan");
                }}
              >
                Мой тариф <ArrowUpRight size={17} />
              </button>
              <button
                onClick={() => {
                  setMenu(false);
                  setDialog("support");
                }}
              >
                Поддержка <LifeBuoy size={17} />
              </button>
              <button onClick={logout}>
                Выйти <LogOut size={17} />
              </button>
            </div>
          )}
        </div>
      </header>
      <main>
        <div className="desk-heading">
          <div>
            <h1>
              Мои <em>проекты</em>
            </h1>
            <button type="button" className="plan-status" onClick={() => setDialog("plan")}>
              Тариф «{activePlan.title}» · {numberLabel(total)} из {frameCount(activePlan.max)}
              <ArrowUpRight size={16} />
            </button>
          </div>
          <button
            className="btn orange-btn"
            onClick={() => openProject(filter === "portfolio" ? "portfolio" : "gallery")}
          >
            <Plus size={20} />
            Создать проект
          </button>
        </div>
        {!remove && failed && (
          <p className="error" role="alert">
            {failed}
          </p>
        )}
        {projects.length > 0 ? (
          <>
            <div className="desk-filters">
              <div className="segment" role="group" aria-label="Фильтр проектов">
                {(Object.keys(filters) as (keyof typeof filters)[]).map((key) => (
                  <button key={key} onClick={() => setFilter(key)} aria-pressed={filter === key}>
                    {filters[key]}
                  </button>
                ))}
              </div>
              <label>
                <Search size={18} />
                <input
                  type="search"
                  placeholder="Поиск по проектам"
                  aria-label="Поиск по проектам"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </label>
            </div>
            {visible.length ? (
              <div className="project-grid">
                {visible.map((project) => (
                  <article className="project-item" key={project.id}>
                    <Link href={`/dashboard/${project.id}`}>
                      <div className={`project-art bg-${project.theme}`}>
                        {project.coverId ? (
                          <Image unoptimized src={`/api/photos/${project.coverId}?size=thumb`} alt="" fill />
                        ) : (
                          <ImagePlus />
                        )}
                        <span className={`project-state ${project.status}`}>
                          {project.status === "draft" ? "Черновик" : "Опубликовано"}
                        </span>
                      </div>
                      <h2>{project.title}</h2>
                      <p>
                        {project.kind === "gallery" ? "Галерея" : "Портфолио"} ·{" "}
                        {frameCount(project.photoCount)}
                        {project.clientName && ` · ${project.clientName}`}
                      </p>
                    </Link>
                    <button
                      type="button"
                      className="icon-button project-remove"
                      aria-label={`Удалить ${project.title}`}
                      onClick={() => {
                        setFailed("");
                        setRemove(project);
                      }}
                    >
                      <Trash2 size={17} />
                    </button>
                  </article>
                ))}
              </div>
            ) : (
              <div className="empty-projects">
                <h2>Таких проектов пока нет</h2>
                <button
                  className="text-link"
                  onClick={() => {
                    setFilter("all");
                    setSearch("");
                  }}
                >
                  Показать все проекты <ArrowRight />
                </button>
              </div>
            )}
          </>
        ) : (
          <section className="empty-projects">
            <div className="first-story" aria-hidden="true">
              {["vow", "sol", "motion"].map((id) => (
                <div key={id}>
                  <Image unoptimized src={`/series/${id}.jpg`} fill alt="" />
                </div>
              ))}
            </div>
            <h2>С чего начнём?</h2>
            <p>Передайте первую съёмку клиенту или соберите личный сайт из любимых работ.</p>
            <div>
              <button className="btn ink-btn" onClick={() => openProject("gallery")}>
                Создать галерею
              </button>
              <button className="btn outline-btn" onClick={() => openProject("portfolio")}>
                Создать портфолио
              </button>
            </div>
          </section>
        )}
      </main>
      {dialog === "support" && <Support onClose={close} />}
      {dialog === "project" && <NewProject initialKind={newKind} initialTheme={theme} close={close} />}
      {dialog === "plan" && (
        <PlanPicker selected={plan || activePlan.id} current={activePlan.id} count={total} close={close} />
      )}
      {remove && (
        <Dialog title="Удалить проект" onClose={() => setRemove(null)} dismiss={!busy}>
          <span className="label">
            <Trash2 size={16} />
            Удаление
          </span>
          <h2>Удалить проект?</h2>
          <p>«{remove.title}» и все снимки внутри будут удалены без возможности восстановления.</p>
          {failed && <p className="error">{failed}</p>}
          <div className="confirm-row">
            <button className="btn outline-btn" disabled={busy} onClick={() => setRemove(null)}>
              Отменить
            </button>
            <button className="btn ink-btn" onClick={confirmDelete} disabled={busy}>
              {busy ? "Удаляем…" : "Удалить"}
            </button>
          </div>
        </Dialog>
      )}
    </div>
  );
}
