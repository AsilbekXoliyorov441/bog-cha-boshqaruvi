import { action, query } from "./_generated/server";
import { v, ConvexError } from "convex/values";
import { internal } from "./_generated/api";
import { createAccount, modifyAccountCredentials, invalidateSessions } from "@convex-dev/auth/server";
import { requireRole, requireRoleAction } from "./lib/guard";
import { generatePassword } from "./lib/password";

export const createTeacher = action({
  args: { fullName: v.string(), username: v.string() },
  handler: async (ctx, args) => {
    await requireRoleAction(ctx, "superadmin");
    const fullName = args.fullName.trim();
    const username = args.username.trim();
    if (!fullName || !username) {
      throw new ConvexError("Ism va login kiritilishi shart");
    }
    const available = await ctx.runQuery(internal.users.usernameAvailable, { username });
    if (!available) throw new ConvexError("Bu login band, boshqasini tanlang");

    const password = generatePassword();
    const email = `${username}@bogcha.local`;
    const { user } = await createAccount(ctx, {
      provider: "password-custom",
      account: { id: email, secret: password },
      profile: { email, name: fullName, username, role: "teacher" as const },
    });
    return { userId: user._id, username, password };
  },
});

export const listTeachers = query({
  args: {},
  handler: async (ctx) => {
    await requireRole(ctx, "superadmin");
    const teachers = await ctx.db
      .query("users")
      .withIndex("by_role", (q) => q.eq("role", "teacher"))
      .collect();
    return await Promise.all(
      teachers.map(async (t) => {
        const group = await ctx.db
          .query("groups")
          .withIndex("by_teacher", (q) => q.eq("teacherId", t._id))
          .first();
        return {
          _id: t._id,
          name: t.name ?? "",
          username: t.username ?? "",
          groupName: group?.name ?? null,
        };
      }),
    );
  },
});

export const resetTeacherPassword = action({
  args: { userId: v.id("users") },
  handler: async (
    ctx,
    args,
  ): Promise<{ username: string | undefined; password: string }> => {
    await requireRoleAction(ctx, "superadmin");
    const teacher = await ctx.runQuery(internal.users.getUserById, { userId: args.userId });
    if (!teacher || teacher.role !== "teacher") throw new ConvexError("Bog'cha opa topilmadi");

    const password = generatePassword();
    await modifyAccountCredentials(ctx, {
      provider: "password-custom",
      account: { id: teacher.email!, secret: password },
    });
    await invalidateSessions(ctx, { userId: args.userId });
    return { username: teacher.username, password };
  },
});
