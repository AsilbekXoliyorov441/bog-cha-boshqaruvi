import { action, internalMutation, internalQuery, mutation, query } from "./_generated/server";
import { v, ConvexError } from "convex/values";
import { internal } from "./_generated/api";
import { createAccount, modifyAccountCredentials, invalidateSessions } from "@convex-dev/auth/server";
import { requireRole, requireRoleAction } from "./lib/guard";
import { generatePassword } from "./lib/password";
import type { Doc, Id } from "./_generated/dataModel";

export const createStudent = action({
  args: {
    fullName: v.string(),
    birthDate: v.optional(v.string()),
    groupId: v.optional(v.id("groups")),
    parentFullName: v.string(),
    parentUsername: v.string(),
  },
  handler: async (
    ctx,
    args,
  ): Promise<{
    studentId: Id<"students">;
    parentUserId: Id<"users">;
    username: string;
    password: string;
  }> => {
    await requireRoleAction(ctx, "superadmin");
    const fullName = args.fullName.trim();
    const parentFullName = args.parentFullName.trim();
    const parentUsername = args.parentUsername.trim();
    if (!fullName || !parentFullName || !parentUsername) {
      throw new ConvexError("Barcha maydonlarni to'ldiring");
    }
    const available = await ctx.runQuery(internal.users.usernameAvailable, {
      username: parentUsername,
    });
    if (!available) throw new ConvexError("Bu login band, boshqasini tanlang");

    const password = generatePassword();
    const email = `${parentUsername}@bogcha.local`;
    const { user: parentUser } = await createAccount(ctx, {
      provider: "password-custom",
      account: { id: email, secret: password },
      profile: {
        email,
        name: parentFullName,
        username: parentUsername,
        role: "parent" as const,
      },
    });

    const studentId = await ctx.runMutation(internal.students.insertStudentRow, {
      fullName,
      birthDate: args.birthDate,
      groupId: args.groupId,
      parentUserId: parentUser._id,
    });

    return { studentId, parentUserId: parentUser._id, username: parentUsername, password };
  },
});

export const insertStudentRow = internalMutation({
  args: {
    fullName: v.string(),
    birthDate: v.optional(v.string()),
    groupId: v.optional(v.id("groups")),
    parentUserId: v.id("users"),
  },
  handler: async (ctx, args): Promise<Id<"students">> => await ctx.db.insert("students", args),
});

export const listStudents = query({
  args: { groupId: v.optional(v.id("groups")) },
  handler: async (ctx, args) => {
    await requireRole(ctx, "superadmin");
    const students = args.groupId
      ? await ctx.db
          .query("students")
          .withIndex("by_group", (q) => q.eq("groupId", args.groupId))
          .collect()
      : await ctx.db.query("students").collect();
    return await Promise.all(
      students.map(async (s) => {
        const group = s.groupId ? await ctx.db.get(s.groupId) : null;
        const parent = await ctx.db.get(s.parentUserId);
        return {
          _id: s._id,
          fullName: s.fullName,
          birthDate: s.birthDate ?? null,
          groupId: s.groupId ?? null,
          groupName: group?.name ?? null,
          parentName: parent?.name ?? "",
          parentUsername: parent?.username ?? "",
        };
      }),
    );
  },
});

export const updateStudentGroup = mutation({
  args: { studentId: v.id("students"), groupId: v.optional(v.id("groups")) },
  handler: async (ctx, args) => {
    await requireRole(ctx, "superadmin");
    const student = await ctx.db.get(args.studentId);
    if (!student) throw new ConvexError("O'quvchi topilmadi");
    if (args.groupId) {
      const group = await ctx.db.get(args.groupId);
      if (!group) throw new ConvexError("Guruh topilmadi");
    }
    await ctx.db.patch(args.studentId, { groupId: args.groupId });
  },
});

export const resetParentPassword = action({
  args: { studentId: v.id("students") },
  handler: async (
    ctx,
    args,
  ): Promise<{ username: string | undefined; password: string }> => {
    await requireRoleAction(ctx, "superadmin");
    const student = await ctx.runQuery(internal.students.getStudentById, {
      studentId: args.studentId,
    });
    if (!student) throw new ConvexError("O'quvchi topilmadi");
    const parent = await ctx.runQuery(internal.users.getUserById, {
      userId: student.parentUserId,
    });
    if (!parent) throw new ConvexError("Ota-ona topilmadi");

    const password = generatePassword();
    await modifyAccountCredentials(ctx, {
      provider: "password-custom",
      account: { id: parent.email!, secret: password },
    });
    await invalidateSessions(ctx, { userId: parent._id });
    return { username: parent.username, password };
  },
});

export const getStudentById = internalQuery({
  args: { studentId: v.id("students") },
  handler: async (ctx, args): Promise<Doc<"students"> | null> => await ctx.db.get(args.studentId),
});
