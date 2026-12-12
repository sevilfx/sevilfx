import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { plans } from "@/lib/studio";
import { failure, getUsage } from "@/lib/server-projects";

// Early access has no paid subscriptions. The plan selects the active photo limit.
export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user) return failure("Войдите в аккаунт", 401);
  const input = await request.json().catch(() => null);
  const plan = plans.find((p) => p.id === input?.plan);
  if (!plan) return failure("Тариф не найден");
  return db.transaction(async (tx) => {
    await tx.select({ id: users.id }).from(users).where(eq(users.id, user.id)).for("update");
    if ((await getUsage(tx, user.id)) > plan.max)
      return failure("На этом тарифе не хватит места для всех ваших снимков", 409);
    await tx.update(users).set({ plan: plan.id }).where(eq(users.id, user.id));
    return Response.json({ plan: plan.id });
  });
}
