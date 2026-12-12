import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { projects } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { styleKey } from "@/lib/studio";
import { failure } from "@/lib/server-projects";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return failure("Требуется вход", 401);
  const rows = await db
    .select()
    .from(projects)
    .where(eq(projects.userId, user.id))
    .orderBy(desc(projects.createdAt));
  return Response.json({ projects: rows });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return failure("Сначала войдите в аккаунт", 401);
  const input = await request.json().catch(() => null);
  const title = typeof input?.title === "string" ? input.title.trim() : "";
  const kind = input?.kind === "portfolio" ? "portfolio" : "gallery";
  const clientName =
    kind === "gallery" && typeof input?.clientName === "string" ? input.clientName.trim() : "";
  if (title.length < 2 || title.length > 100) return failure("Укажите название от 2 до 100 символов");
  if (clientName.length > 100) return failure("Слишком длинное имя клиента");
  const [project] = await db
    .insert(projects)
    .values({
      userId: user.id,
      title,
      clientName,
      kind,
      theme: styleKey(input.theme),
      allowDownloads: kind === "gallery",
    })
    .returning();
  return Response.json({ project }, { status: 201 });
}
