import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AuthForm from "@/components/auth-form";
import { getCurrentUser } from "@/lib/auth";
import { styleKey } from "@/lib/studio";
import "../auth.css";

export const metadata: Metadata = {
  title: "Вход",
  description: "Войдите в Sevilfx, чтобы управлять своими проектами.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ new?: string; theme?: string }>;
}) {
  const params = await searchParams;
  const query =
    params.new === "portfolio" || params.new === "gallery"
      ? `?new=${params.new}&theme=${styleKey(params.theme)}`
      : "";
  if (await getCurrentUser()) redirect(`/dashboard${query}`);
  return <AuthForm mode="login" query={query} />;
}
