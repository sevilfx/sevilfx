import sharp from "sharp";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { photos, projects, users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { failure, frameColumns, getUsage } from "@/lib/server-projects";
import { getPlan, MAX_FILE_SIZE, toFrame, uuidPattern } from "@/lib/studio";

export const runtime = "nodejs";

async function prepare(file: File) {
  const original = Buffer.from(await file.arrayBuffer());
  const picture = sharp(original, { limitInputPixels: 50_000_000 });
  const { format, pages } = await picture.metadata();
  if (!["jpeg", "png", "webp"].includes(format) || (pages && pages !== 1)) return null;
  const preview = await picture
    .autoOrient()
    .resize(2304, 2304, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 90 })
    .toBuffer({ resolveWithObject: true });
  const thumbnail = await sharp(preview.data)
    .resize(760, 760, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 83 })
    .toBuffer();
  const clean = file.name.replace(/[\u0000-\u001f\\/]/g, "");
  const base =
    Array.from(clean.replace(/\.[^.]*$/, ""))
      .slice(0, 180)
      .join("") || "photo";
  const extension = clean.match(/\.(jpe?g|png|webp)$/i)?.[1];
  const matches = extension?.toLowerCase().replace(/^jpg$/, "jpeg") === format;
  const name = `${base}.${matches ? extension : format === "jpeg" ? "jpg" : format}`;
  return {
    name,
    mime: `image/${format}`,
    original,
    preview: preview.data,
    thumbnail,
    width: preview.info.width,
    height: preview.info.height,
  };
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return failure("Войдите в аккаунт", 401);
  const { id } = await params;
  if (!uuidPattern.test(id)) return failure("Проект не найден", 404);
  if (Number(request.headers.get("content-length")) > MAX_FILE_SIZE + 65536)
    return failure("Максимальный размер — 15 МБ", 413);
  const owned = and(eq(projects.id, id), eq(projects.userId, user.id));
  const [existing] = await db.select({ id: projects.id }).from(projects).where(owned);
  if (!existing) return failure("Проект не найден", 404);
  const form = await request.formData().catch(() => null);
  const file = form?.get("photo");
  if (!(file instanceof File) || !file.size) return failure("Выберите файл изображения");
  if (file.size > MAX_FILE_SIZE) return failure("Максимальный размер — 15 МБ", 413);
  const image = await prepare(file).catch(() => null);
  if (!image) return failure("Подойдёт снимок JPEG, PNG или WebP до 50 мегапикселей");

  return db.transaction(async (tx) => {
    const [account] = await tx
      .select({ plan: users.plan })
      .from(users)
      .where(eq(users.id, user.id))
      .for("update");
    const [current] = await tx.select().from(projects).where(owned).for("update");
    if (!current || !account) return failure("Проект не найден", 404);
    if ((await getUsage(tx, user.id)) >= getPlan(account.plan).max)
      return failure("Лимит тарифа исчерпан. Выберите другой тариф в кабинете.", 409);
    const [result] = await tx
      .insert(photos)
      .values({ ...image, projectId: id })
      .returning(frameColumns);
    const [project] = await tx
      .update(projects)
      .set({ coverId: current.coverId ?? result.id, photoCount: current.photoCount + 1 })
      .where(owned)
      .returning();
    return Response.json({ photo: toFrame(result), project }, { status: 201 });
  });
}
