import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AuthForm from "@/components/auth-form";
import { getCurrentUser } from "@/lib/auth";
import { styleKey, getPlan } from "@/lib/studio";
import "../auth.css";

export const metadata: Metadata = {
  title: "Регистрация",
  description: "Зарегистрируйтесь бесплатно и соберите первое портфолио или галерею на Sevilfx.",
};

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ plan?: string; new?: string; theme?: string }>;
}) {
  const params = await searchParams;
  const plan = getPlan(params.plan || "free").id;
  const query =
    params.new === "portfolio" || params.new === "gallery"
      ? `?new=${params.new}&theme=${styleKey(params.theme)}`
      : "";
  if (await getCurrentUser()) redirect(`/dashboard${query || (params.plan ? `?plan=${plan}` : "")}`);
  return <AuthForm mode="signup" plan={plan} query={query} />;
}
