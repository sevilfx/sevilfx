import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { projects } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { listFrames } from "@/lib/server-projects";
import { uuidPattern } from "@/lib/studio";
import Editor from "@/components/editor";
import "./editor.css";

export const metadata: Metadata = { title: "Редактор проекта", robots: { index: false } };

export default async function EditPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const { id } = await params;
  if (!uuidPattern.test(id)) notFound();
  const [project] = await db
    .select()
    .from(projects)
    .where(and(eq(projects.id, id), eq(projects.userId, user.id)));
  if (!project) notFound();
  const frames = await listFrames(id, true);
  return (
    <Editor
      key={id}
      initial={{ ...project, createdAt: project.createdAt.toISOString() }}
      initialFrames={frames}
    />
  );
}
