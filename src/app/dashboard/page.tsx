import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { projects } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { styleKey } from "@/lib/studio";
import Dashboard from "@/components/dashboard";

export const metadata: Metadata = { title: "Мои проекты", robots: { index: false } };

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ new?: string; theme?: string; plan?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const params = await searchParams;
  const rows = await db
    .select()
    .from(projects)
    .where(eq(projects.userId, user.id))
    .orderBy(desc(projects.createdAt));
  const initialProjects = rows.map((project) => ({ ...project, createdAt: project.createdAt.toISOString() }));
  const mode = params.new === "gallery" || params.new === "portfolio" ? params.new : undefined;
  return (
    <Dashboard
      user={user}
      projects={initialProjects}
      intent={mode}
      theme={styleKey(params.theme)}
      plan={params.plan}
    />
  );
}
