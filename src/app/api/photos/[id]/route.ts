import { and, asc, eq, inArray, or } from "drizzle-orm";
import { db } from "@/db";
import { photos, projects } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { uuidPattern } from "@/lib/studio";
import { failure } from "@/lib/server-projects";

type Params = { params: Promise<{ id: string }> };
const missing = () => failure("Снимок недоступен", 404);

function access(owner?: string) {
  const publicProject = eq(projects.status, "published");
  return owner ? or(publicProject, eq(projects.userId, owner)) : publicProject;
}

export async function GET(request: Request, { params }: Params) {
  const { id } = await params;
  if (!uuidPattern.test(id)) return missing();
  const user = await getCurrentUser();
  const query = new URL(request.url).searchParams;
  const download = query.get("download") === "1";
  const data = download ? photos.original : query.get("size") === "thumb" ? photos.thumbnail : photos.preview;
  const [row] = await db
    .select({ data, mime: photos.mime, name: photos.name })
    .from(photos)
    .innerJoin(projects, eq(photos.projectId, projects.id))
    .where(
      and(
        eq(photos.id, id),
        access(user?.id),
        download
          ? or(eq(projects.allowDownloads, true), user ? eq(projects.userId, user.id) : undefined)
          : undefined,
      ),
    );
  if (!row) return missing();
  const headers = new Headers({
    "Content-Type": download ? row.mime : "image/webp",
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
  });
  if (download) {
    const encoded = encodeURIComponent(row.name).replace(
      /['()*]/g,
      (s) => `%${s.charCodeAt(0).toString(16)}`,
    );
    headers.set("Content-Disposition", `attachment; filename*=UTF-8''${encoded}`);
  }
  return new Response(new Uint8Array(row.data), { headers });
}

export async function PATCH(request: Request, { params }: Params) {
  const { id } = await params;
  if (!uuidPattern.test(id)) return missing();
  const user = await getCurrentUser();
  const data = await request.json().catch(() => null);
  if (typeof data?.picked !== "boolean") return failure("Укажите отметку");
  const eligible = db
    .select({ id: projects.id })
    .from(projects)
    .where(and(access(user?.id), eq(projects.kind, "gallery")));
  const [result] = await db
    .update(photos)
    .set({ picked: data.picked })
    .where(and(eq(photos.id, id), inArray(photos.projectId, eligible)))
    .returning({ id: photos.id, picked: photos.picked });
  return result ? Response.json(result) : missing();
}

export async function DELETE(_request: Request, { params }: Params) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) return failure("Войдите в аккаунт", 401);
  if (!uuidPattern.test(id)) return missing();
  return db.transaction(async (tx) => {
    const [project] = await tx
      .select({
        id: projects.id,
        coverId: projects.coverId,
        total: projects.photoCount,
        status: projects.status,
      })
      .from(projects)
      .innerJoin(photos, eq(photos.projectId, projects.id))
      .where(and(eq(photos.id, id), eq(projects.userId, user.id)))
      .for("update", { of: projects });
    if (!project) return missing();
    const [deleted] = await tx.delete(photos).where(eq(photos.id, id)).returning({ id: photos.id });
    if (!deleted) return missing();
    let cover = project.coverId;
    if (cover === deleted.id) {
      const [next] = await tx
        .select({ id: photos.id })
        .from(photos)
        .where(eq(photos.projectId, project.id))
        .orderBy(asc(photos.createdAt))
        .limit(1);
      cover = next?.id ?? null;
    }
    const [updated] = await tx
      .update(projects)
      .set({
        coverId: cover,
        photoCount: project.total - 1,
        status: project.total === 1 ? "draft" : project.status,
      })
      .where(eq(projects.id, project.id))
      .returning();
    return Response.json({ project: updated });
  });
}
