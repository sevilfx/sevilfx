import { db } from "@/db";
import { leads } from "@/db/schema";
import { failure } from "@/lib/server-projects";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const message = typeof body?.message === "string" ? body.message.trim() : "";
  if (name.length < 2 || name.length > 80) return failure("Укажите имя от 2 до 80 символов");
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return failure("Укажите корректный адрес почты");
  if (message.length < 3 || message.length > 3000) return failure("Напишите сообщение от 3 до 3000 символов");
  try {
    await db.insert(leads).values({ name, email, message, source: "support" });
    return Response.json({ ok: true }, { status: 201 });
  } catch {
    return failure("Не удалось отправить сообщение, попробуйте позже", 500);
  }
}
