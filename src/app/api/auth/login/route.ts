import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { createSession, verifyPassword } from "@/lib/auth";
import { failure } from "@/lib/server-projects";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  if (!email || !password || email.length > 254 || password.length > 256)
    return failure("Укажите электронную почту и пароль");
  try {
    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (!user || !verifyPassword(password, user.passwordHash))
      return failure("Неверная почта или пароль", 401);
    await createSession(user.id);
    return Response.json({ user: { id: user.id, name: user.name, email: user.email, plan: user.plan } });
  } catch {
    return failure("Не удалось войти. Попробуйте ещё раз.", 500);
  }
}
