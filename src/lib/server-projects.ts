import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { photos, projects } from "@/db/schema";
import { toFrame } from "@/lib/studio";

// Do not SELECT the binary columns when listing photographs.
export const frameColumns = {
  id: photos.id,
  name: photos.name,
  width: photos.width,
  height: photos.height,
  picked: photos.picked,
};

export async function listFrames(id: string, downloads: boolean) {
  const items = await db
    .select(frameColumns)
    .from(photos)
    .where(eq(photos.projectId, id))
    .orderBy(asc(photos.createdAt), asc(photos.id));
  return items.map((item) => toFrame(item, downloads));
}

export type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

export async function getUsage(tx: Transaction, userId: string) {
  const entries = await tx
    .select({ count: projects.photoCount })
    .from(projects)
    .where(eq(projects.userId, userId));
  return entries.reduce((n, row) => n + row.count, 0);
}

export function failure(error: string, status = 400) {
  return Response.json({ error }, { status });
}
