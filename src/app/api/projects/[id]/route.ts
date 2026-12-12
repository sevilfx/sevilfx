import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { photos, projects } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { failure, listFrames } from "@/lib/server-projects";
import { styleKey, uuidPattern } from "@/lib/studio";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  const user = await getCurrentUser();
  if (!user) return failure("Войдите в аккаунт", 401);
  const { id } = await params;
  if (!uuidPattern.test(id)) return failure("Проект не найден", 404);
  const [project] = await db
    .select()
    .from(projects)
    .where(and(eq(projects.id, id), eq(projects.userId, user.id)));
  if (!project) return failure("Проект не найден", 404);
  return Response.json(
    { project, frames: await listFrames(id, true) },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function PATCH(request: Request, { params }: Params) {
  const user = await getCurrentUser();
  if (!user) return failure("Войдите в аккаунт", 401);
  const { id } = await params;
  if (!uuidPattern.test(id)) return failure("Проект не найден", 404);
  const data = await request.json().catch(() => null);
  if (!data || typeof data !== "object") return failure("Проверьте данные проекта");
  const where = and(eq(projects.id, id), eq(projects.userId, user.id));
  return db.transaction(async (tx) => {
    const [old] = await tx.select().from(projects).where(where).for("update");
    if (!old) return failure("Проект не найден", 404);
    const title = typeof data.title === "string" ? data.title.trim() : old.title;
    const clientName = typeof data.clientName === "string" ? data.clientName.trim() : old.clientName;
    const description = typeof data.description === "string" ? data.description.trim() : old.description;
    const contact = typeof data.contact === "string" ? data.contact.trim() : old.contact;
    const status = data.status ?? old.status;
    const theme = styleKey(data.theme ?? old.theme);
    const coverId = data.coverId ?? old.coverId;
    const allowDownloads =
      typeof data.allowDownloads === "boolean" ? data.allowDownloads : old.allowDownloads;
    if (title.length < 2 || title.length > 100)
      return failure("Название должно содержать от 2 до 100 символов");
    if (clientName.length > 100 || description.length > 600) return failure("Сократите имя или описание");
    if (contact && (contact.length > 254 || !/^[^@\s?&#]+@[^@\s?&#]+\.[^@\s?&#]+$/.test(contact)))
      return failure("Проверьте контактный адрес");
    if (status !== "published" && status !== "draft") return failure("Неизвестное состояние проекта");
    if (status === "published" && !old.photoCount)
      return failure("Для публикации добавьте хотя бы один снимок");
    if (coverId !== old.coverId) {
      if (typeof coverId !== "string" || !uuidPattern.test(coverId))
        return failure("Укажите снимок для обложки");
      const [match] = await tx
        .select({ id: photos.id })
        .from(photos)
        .where(and(eq(photos.id, coverId), eq(photos.projectId, id)));
      if (!match) return failure("Обложка не найдена в проекте");
    }
    const [project] = await tx
      .update(projects)
      .set({
        title,
        description,
        status,
        theme,
        coverId,
        contact,
        clientName: old.kind === "gallery" ? clientName : "",
        allowDownloads: old.kind === "gallery" && allowDownloads,
      })
      .where(where)
      .returning();
    return Response.json({ project });
  });
}

export async function DELETE(_request: Request, { params }: Params) {
  const user = await getCurrentUser();
  if (!user) return failure("Требуется вход", 401);
  const { id } = await params;
  if (!uuidPattern.test(id)) return failure("Проект не найден", 404);
  const result = await db
    .delete(projects)
    .where(and(eq(projects.id, id), eq(projects.userId, user.id)))
    .returning({ id: projects.id });
  return result.length ? Response.json({ ok: true }) : failure("Проект не найден", 404);
}
