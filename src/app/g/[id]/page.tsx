import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { projects, users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { examples, picture } from "@/lib/collection";
import { listFrames } from "@/lib/server-projects";
import { uuidPattern } from "@/lib/studio";
import Album from "@/components/album";
import "./album.css";

export const metadata: Metadata = {
  title: "Фотографии",
  description: "Просмотр коллекции на Sevilfx",
  robots: { index: false, follow: false },
};

export default async function AlbumPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const demo = examples.find((entry) => entry.id === id);
  if (demo) {
    const frames = demo.images.map((key) => {
      const frame = picture(key);
      return demo.kind === "gallery" ? { ...frame, download: frame.src } : frame;
    });
    return (
      <Album
        key={id}
        project={{ ...demo, contact: "", coverId: demo.cover }}
        initialFrames={frames}
        mode="demo"
      />
    );
  }
  if (!uuidPattern.test(id)) notFound();
  const [project] = await db
    .select({
      id: projects.id,
      author: users.name,
      owner: users.id,
      status: projects.status,
      title: projects.title,
      description: projects.description,
      contact: projects.contact,
      theme: projects.theme,
      kind: projects.kind,
      coverId: projects.coverId,
      allowDownloads: projects.allowDownloads,
    })
    .from(projects)
    .innerJoin(users, eq(users.id, projects.userId))
    .where(eq(projects.id, id));
  if (!project) notFound();
  const { owner, status, allowDownloads, ...page } = project;
  if (status !== "published" && (await getCurrentUser())?.id !== owner) notFound();
  const frames = await listFrames(id, allowDownloads);
  return (
    <Album
      key={id}
      project={page}
      initialFrames={frames}
      mode={status === "published" ? "published" : "preview"}
    />
  );
}
