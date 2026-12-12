import { db } from "@/db";
import { users } from "@/db/schema";
import { createSession, hashPassword } from "@/lib/auth";
import { getPlan } from "@/lib/studio";
import { failure } from "@/lib/server-projects";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  const plan = getPlan(body?.plan).id;
  if (name.length < 2 || name.length > 80) return failure("Укажите имя от 2 до 80 символов");
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return failure("Проверьте адрес электронной почты");
  if (password.length < 6 || password.length > 256)
    return failure("Пароль должен содержать от 6 до 256 символов");

  try {
    const [user] = await db
      .insert(users)
      .values({ name, email, passwordHash: hashPassword(password), plan })
      .onConflictDoNothing({ target: users.email })
      .returning({ id: users.id, name: users.name, email: users.email, plan: users.plan });
    if (!user) return failure("Этот адрес уже зарегистрирован. Войдите в свой аккаунт.", 409);
    await createSession(user.id);
    return Response.json({ user }, { status: 201 });
  } catch {
    return failure("Не удалось создать аккаунт. Попробуйте ещё раз.", 500);
  }
}
