"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Copy,
  Eye,
  Heart,
  ImagePlus,
  Link2,
  Plus,
  RefreshCw,
  SlidersHorizontal,
  Star,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { api, patch, errorText, copyText } from "@/lib/client";
import { type Frame, type Project, frameCount, styleKey, MAX_FILE_SIZE } from "@/lib/studio";
import { Brand, Iris } from "./ui";
import { Dialog } from "./dialog";
import { Lightbox } from "./lightbox";
import { StylePicker } from "./project-design";

type Pane = "settings" | "publish" | "share" | "unpublish" | "delete" | "names";
type Result = { project: Project };

export default function Editor({ initial, initialFrames }: { initial: Project; initialFrames: Frame[] }) {
  const [project, setProject] = useState(initial);
  const [frames, setFrames] = useState(initialFrames);
  const [theme, setTheme] = useState(styleKey(initial.theme));
  const [pickedOnly, setPickedOnly] = useState(false);
  const [pane, setPane] = useState<Pane | null>(null);
  const [remove, setRemove] = useState<Frame | null>(null);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [working, setWorking] = useState(false);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [copied, setCopied] = useState(false);
  const [over, setOver] = useState(false);
  const [link, setLink] = useState("");
  const picker = useRef<HTMLInputElement>(null);
  const endpoint = `/api/projects/${project.id}`;
  const preview = `/g/${project.id}`;
  const published = project.status === "published";
  const gallery = project.kind === "gallery";
  const selection = frames.filter((frame) => frame.picked);
  const visible = pickedOnly ? selection : frames;
  const names = selection.map((frame) => frame.name).join("\n");

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 3100);
    return () => clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    // Reload client choices when the photographer returns to the tab.
    if (working || pane || lightbox !== null || !published || !gallery) return;
    const abort = new AbortController();
    const refresh = async () => {
      try {
        const data = await api<Result & { frames: Frame[] }>(endpoint, { signal: abort.signal });
        if (!abort.signal.aborted) {
          setFrames(data.frames);
          setProject(data.project);
        }
      } catch {
        /* A manual refresh can display a connection error. */
      }
    };
    window.addEventListener("focus", refresh);
    return () => {
      abort.abort();
      window.removeEventListener("focus", refresh);
    };
  }, [working, pane, published, gallery, endpoint, lightbox]);

  const open = (next: Pane | null) => {
    setError("");
    setCopied(false);
    if (next === "settings") setTheme(styleKey(project.theme));
    if (next === "share") setLink(new URL(preview, window.location.href).href);
    setPane(next);
  };
  const close = () => open(null);
  const feedback = (text: string) => {
    setNotice(text);
  };

  async function run(task: () => Promise<void>) {
    if (working) return;
    setWorking(true);
    setError("");
    try {
      await task();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setWorking(false);
    }
  }
  function update(values: Partial<Project>, message: string, next: Pane | null = null) {
    return run(async () => {
      const data = await patch<Result>(endpoint, values);
      setProject(data.project);
      open(next);
      feedback(message);
    });
  }
  function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    update(
      {
        title: String(data.get("title")),
        clientName: String(data.get("clientName") || ""),
        description: String(data.get("description") || ""),
        contact: String(data.get("contact") || ""),
        allowDownloads: data.has("allowDownloads"),
        theme,
      },
      "Настройки сохранены",
    );
  }
  function refreshPicks() {
    run(async () => {
      const result = await api<Result & { frames: Frame[] }>(endpoint);
      setFrames(result.frames);
      setProject(result.project);
      feedback("Отбор обновлён");
    });
  }
  async function getNames() {
    if (await copyText(names)) feedback("Имена файлов скопированы");
    else open("names");
  }
  function deletePhoto() {
    if (!remove) return;
    const id = remove.id;
    run(async () => {
      const data = await api<Result>(`/api/photos/${id}`, { method: "DELETE" });
      setProject(data.project);
      setFrames((list) => list.filter((photo) => photo.id !== id));
      if (data.project.photoCount === 0) setPickedOnly(false);
      setRemove(null);
      close();
      feedback("Снимок удалён");
    });
  }

  function upload(files: File[]) {
    if (!files.length || working) return;
    run(async () => {
      let uploaded = 0;
      const problems: string[] = [];
      setPickedOnly(false);
      for (const [i, file] of files.entries()) {
        setProgress(`Загрузка ${i + 1} из ${files.length}`);
        if (file.size > MAX_FILE_SIZE) {
          problems.push(`${file.name}: больше 15 МБ`);
          continue;
        }
        const data = new FormData();
        data.append("photo", file);
        try {
          const result = await api<Result & { photo: Frame }>(`${endpoint}/photos`, {
            method: "POST",
            body: data,
          });
          setFrames((current) => [...current, result.photo]);
          setProject(result.project);
          uploaded++;
        } catch (e) {
          const message = errorText(e);
          problems.push(`${file.name}: ${message}`);
          if (message.includes("Лимит") || message.includes("Войдите")) break;
        }
      }
      setProgress("");
      if (problems.length)
        setError(`Загружено ${uploaded} из ${files.length}. ${problems.slice(0, 2).join(". ")}`);
      else feedback(`Добавлено: ${frameCount(uploaded)}`);
    });
  }

  const failure = error && (
    <p className="error" role="alert">
      {error}
    </p>
  );
  return (
    <div
      className="wrap editor"
      onDragOver={(e) => {
        e.preventDefault();
        if (!working) setOver(true);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        upload(Array.from(e.dataTransfer.files));
      }}
    >
      <header className="studio-header">
        <Brand />
        <Link className="text-link back-projects" href="/dashboard">
          <ArrowLeft size={17} />
          Мои проекты
        </Link>
        <div className="edit-actions">
          <Link
            className="btn outline-btn small-btn"
            target="_blank"
            href={preview}
            aria-label="Предпросмотр"
          >
            <Eye size={17} />
            <span>Предпросмотр</span>
          </Link>
          <button
            className="btn ink-btn small-btn"
            onClick={() => open(published ? "share" : "publish")}
            disabled={working}
          >
            {published ? (
              <>
                <Link2 size={18} />
                Поделиться
              </>
            ) : (
              <>
                Опубликовать
                <ArrowUpRight size={17} />
              </>
            )}
          </button>
        </div>
      </header>
      <main>
        <input
          type="file"
          ref={picker}
          className="hidden"
          accept="image/jpeg,image/webp,image/png"
          multiple
          onChange={(e) => {
            upload(Array.from(e.target.files || []));
            e.target.value = "";
          }}
        />
        <div className="editor-head">
          <div>
            <div className="editor-meta">
              <span className={`project-state ${project.status}`}>
                {published ? "Опубликовано" : "Черновик"}
              </span>
              {gallery ? "Галерея" : "Портфолио"}
              {project.clientName && ` · ${project.clientName}`}
            </div>
            <h1>{project.title}</h1>
            <button className="text-link" type="button" onClick={() => open("settings")} disabled={working}>
              <SlidersHorizontal size={17} />
              Настройки проекта
            </button>
          </div>
          {frames.length > 0 && (
            <button className="btn orange-btn" onClick={() => picker.current?.click()} disabled={working}>
              <Plus size={19} />
              {progress || "Добавить фото"}
            </button>
          )}
        </div>
        {!pane && failure}
        {progress && (
          <div role="status" className="upload-progress">
            <span />
            {progress}
          </div>
        )}
        {frames.length === 0 ? (
          <div className="drop-photo">
            <span className="status-icon">
              <ImagePlus size={28} />
            </span>
            <h2>Добавьте фотографии</h2>
            <p>Перетащите сюда снимки или выберите их на устройстве.</p>
            <button className="btn ink-btn" disabled={working} onClick={() => picker.current?.click()}>
              <UploadCloud size={20} />
              Выбрать файлы
            </button>
            <small>JPEG, PNG или WebP · до 15 МБ и 50 Мп на снимок</small>
          </div>
        ) : (
          <>
            <div className="frame-tools">
              {gallery ? (
                <div className="segment">
                  <button onClick={() => setPickedOnly(false)} aria-pressed={!pickedOnly}>
                    Все · {frames.length}
                  </button>
                  <button onClick={() => setPickedOnly(true)} aria-pressed={pickedOnly}>
                    <Heart size={15} />
                    Избранное · {selection.length}
                  </button>
                </div>
              ) : (
                <span>{frameCount(frames.length)}</span>
              )}
              {gallery && (
                <div>
                  {selection.length > 0 && (
                    <button className="text-link" onClick={getNames}>
                      <Copy size={16} />
                      Скопировать имена
                    </button>
                  )}
                  <button
                    className="icon-button"
                    onClick={refreshPicks}
                    disabled={working}
                    aria-label="Обновить отбор"
                    title="Обновить отбор"
                  >
                    <RefreshCw size={16} />
                  </button>
                </div>
              )}
            </div>
            {visible.length === 0 ? (
              <div className="drop-photo">
                <Heart size={32} />
                <h2>Здесь появится отбор</h2>
                <p>Когда клиент отметит кадры в галерее, вернитесь сюда или нажмите «Обновить отбор».</p>
                <button className="text-link" onClick={refreshPicks} disabled={working}>
                  Обновить отбор <RefreshCw size={17} />
                </button>
              </div>
            ) : (
              <>
                <div className="editor-grid">
                  {visible.map((photo, index) => (
                    <article className="edit-frame" key={photo.id}>
                      <button
                        className="edit-image"
                        onClick={() => setLightbox(index)}
                        aria-label={`Просмотреть ${photo.name}`}
                      >
                        <Image fill unoptimized src={photo.thumb} alt={photo.name} />
                        {project.coverId === photo.id && <span>Обложка</span>}
                        {photo.picked && (
                          <Heart fill="currentColor" size={22} aria-label="Отмечено клиентом" />
                        )}
                      </button>
                      <div className="edit-image-info">
                        <span title={photo.name}>{photo.name}</span>
                        <button
                          aria-label="Сделать обложкой"
                          title={project.coverId === photo.id ? "Обложка проекта" : "Сделать обложкой"}
                          disabled={working || project.coverId === photo.id}
                          onClick={() => update({ coverId: photo.id }, "Обложка изменена")}
                        >
                          <Star fill={project.coverId === photo.id ? "currentColor" : "none"} size={17} />
                        </button>
                        <button
                          aria-label={`Удалить ${photo.name}`}
                          title="Удалить снимок"
                          onClick={() => {
                            setRemove(photo);
                            open("delete");
                          }}
                          disabled={working}
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </main>
      {over && (
        <div className="file-overlay" onDragLeave={() => setOver(false)}>
          <span>
            <UploadCloud />
            Отпустите, чтобы добавить снимки
          </span>
        </div>
      )}
      {notice && (
        <div className="toast" role="status">
          {notice}
        </div>
      )}
      {lightbox !== null && <Lightbox start={lightbox} frames={visible} onClose={() => setLightbox(null)} />}
      {pane === "settings" && (
        <Dialog title="Настройки проекта" onClose={close} dismiss={!working}>
          <span className="label">
            <Iris />
            Настройки
          </span>
          <h2>Ваш проект</h2>
          <form className="form-stack" onSubmit={save}>
            <label className="field">
              {gallery ? "Название галереи" : "Имя или название студии"}
              <input name="title" defaultValue={project.title} required minLength={2} maxLength={100} />
            </label>
            {gallery && (
              <label className="field">
                Клиент · видно только вам
                <input
                  name="clientName"
                  defaultValue={project.clientName}
                  maxLength={100}
                  placeholder="Имя клиента"
                />
              </label>
            )}
            <label className="field">
              {gallery ? "Описание съёмки" : "О себе"}
              <textarea
                name="description"
                defaultValue={project.description}
                maxLength={600}
                rows={3}
                placeholder={gallery ? "Дата, место или пара слов для клиента" : "Что и где вы снимаете?"}
              />
            </label>
            <label className="field">
              Публичная почта для связи
              <input
                type="email"
                name="contact"
                maxLength={254}
                defaultValue={project.contact}
                placeholder="Необязательно"
              />
            </label>
            <StylePicker value={theme} onChange={setTheme} />
            {gallery && (
              <label className="check-label">
                <input type="checkbox" defaultChecked={project.allowDownloads} name="allowDownloads" />
                Разрешить скачивание оригиналов
              </label>
            )}
            {failure}
            <button className="btn orange-btn" disabled={working}>
              {working ? "Сохраняем…" : "Сохранить изменения"}
              <Check size={18} />
            </button>
          </form>
        </Dialog>
      )}
      {pane === "publish" && (
        <Dialog title="Публикация проекта" onClose={close} dismiss={!working}>
          <span className="label">
            <Iris />
            Публикация
          </span>
          {frames.length ? (
            <>
              <h2>Открыть доступ?</h2>
              <p>
                Проект и имя автора увидит каждый, у кого есть ссылка.
                {gallery &&
                  (project.allowDownloads
                    ? " Оригиналы можно будет скачать."
                    : " Скачивание оригиналов отключено.")}{" "}
                В любой момент можно вернуть проект в черновики.
              </p>
              {failure}
              <div className="confirm-row">
                <button type="button" className="btn outline-btn" onClick={close} disabled={working}>
                  Отмена
                </button>
                <button
                  className="btn ink-btn"
                  onClick={() => update({ status: "published" }, "", "share")}
                  disabled={working}
                >
                  {working ? "Публикуем…" : "Опубликовать"}
                </button>
              </div>
            </>
          ) : (
            <>
              <h2>Нужен первый кадр</h2>
              <p>Добавьте хотя бы одну фотографию, чтобы опубликовать проект.</p>
              <div className="form-stack">
                <button
                  className="btn orange-btn"
                  onClick={() => {
                    close();
                    picker.current?.click();
                  }}
                >
                  Выбрать файлы
                </button>
              </div>
            </>
          )}
        </Dialog>
      )}
      {pane === "share" && (
        <Dialog title="Поделиться проектом" onClose={close}>
          <span className="label">
            <Iris />
            Опубликовано
          </span>
          <h2>Ваша ссылка</h2>
          <p>Доступ открыт всем, у кого есть ссылка.</p>
          <div className="form-stack">
            <input
              className="box-input"
              aria-label="Ссылка на проект"
              value={link}
              onFocus={(e) => e.target.select()}
              readOnly
            />
            <button
              className="btn orange-btn"
              onClick={async () => {
                if (await copyText(link)) setCopied(true);
                else setError("Выделите и скопируйте ссылку из поля выше.");
              }}
            >
              {copied ? (
                <>
                  <Check size={18} />
                  Ссылка скопирована
                </>
              ) : (
                <>
                  <Copy size={17} />
                  Скопировать ссылку
                </>
              )}
            </button>
            {failure}
            <button className="text-link" onClick={() => open("unpublish")}>
              <X size={17} />
              Снять с публикации
            </button>
          </div>
        </Dialog>
      )}
      {pane === "unpublish" && (
        <Dialog title="Снять с публикации" onClose={close} dismiss={!working}>
          <span className="label">
            <Iris />
            Приватность
          </span>
          <h2>Закрыть доступ?</h2>
          <p>
            Проект станет черновиком. Фотографии и отметки сохранятся, а ссылка снова заработает при
            публикации.
          </p>
          {failure}
          <div className="confirm-row">
            <button className="btn outline-btn" disabled={working} onClick={close}>
              Отмена
            </button>
            <button
              className="btn ink-btn"
              disabled={working}
              onClick={() => update({ status: "draft" }, "Доступ закрыт")}
            >
              Закрыть доступ
            </button>
          </div>
        </Dialog>
      )}
      {pane === "delete" && (
        <Dialog title="Удалить снимок" onClose={close} dismiss={!working}>
          <span className="label">
            <Trash2 size={17} />
            Удаление
          </span>
          <h2>Удалить снимок?</h2>
          <p>
            {remove?.name} будет удалён без возможности восстановления.
            {frames.length === 1 && published && " Проект станет черновиком."}
          </p>
          {failure}
          <div className="confirm-row">
            <button className="btn outline-btn" disabled={working} onClick={close}>
              Отмена
            </button>
            <button type="button" className="btn ink-btn" disabled={working} onClick={deletePhoto}>
              Удалить
            </button>
          </div>
        </Dialog>
      )}
      {pane === "names" && (
        <Dialog title="Имена файлов" onClose={close}>
          <h2>Список файлов</h2>
          <label className="field">
            Скопируйте список
            <textarea rows={6} readOnly value={names} onFocus={(event) => event.target.select()} />
          </label>
        </Dialog>
      )}
    </div>
  );
}
