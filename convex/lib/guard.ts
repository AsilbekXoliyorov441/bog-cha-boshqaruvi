import { ConvexError } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import type { QueryCtx, MutationCtx, ActionCtx } from "../_generated/server";
import type { Doc } from "../_generated/dataModel";
import { api } from "../_generated/api";

type Ctx = QueryCtx | MutationCtx;
export type Role = "superadmin" | "teacher" | "parent";

export async function requireUser(ctx: Ctx): Promise<Doc<"users">> {
  const userId = await getAuthUserId(ctx);
  if (!userId) throw new ConvexError("Tizimga kirilmagan");
  const user = await ctx.db.get(userId);
  if (!user) throw new ConvexError("Foydalanuvchi topilmadi");
  return user;
}

export async function requireRole(ctx: Ctx, role: Role): Promise<Doc<"users">> {
  const user = await requireUser(ctx);
  if (user.role !== role) throw new ConvexError("Ruxsat yo'q");
  return user;
}

// Actions don't have ctx.db, so the caller's identity has to be checked via
// a query round-trip instead of a direct table read.
export async function requireRoleAction(ctx: ActionCtx, role: Role): Promise<Doc<"users">> {
  const me = await ctx.runQuery(api.users.getMe, {});
  if (!me || me.role !== role) throw new ConvexError("Ruxsat yo'q");
  return me;
}
