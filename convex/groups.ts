import { mutation, query } from "./_generated/server";
import { v, ConvexError } from "convex/values";
import { requireRole } from "./lib/guard";

export const createGroup = mutation({
  args: { name: v.string() },
  handler: async (ctx, args) => {
    await requireRole(ctx, "superadmin");
    const name = args.name.trim();
    if (!name) throw new ConvexError("Guruh nomini kiriting");
    return await ctx.db.insert("groups", { name, createdAt: Date.now() });
  },
});

export const listGroups = query({
  args: {},
  handler: async (ctx) => {
    await requireRole(ctx, "superadmin");
    const groups = await ctx.db.query("groups").order("desc").collect();
    return await Promise.all(
      groups.map(async (g) => {
        const teacher = g.teacherId ? await ctx.db.get(g.teacherId) : null;
        const students = await ctx.db
          .query("students")
          .withIndex("by_group", (q) => q.eq("groupId", g._id))
          .collect();
        return {
          _id: g._id,
          name: g.name,
          teacherId: g.teacherId ?? null,
          teacherName: teacher?.name ?? null,
          studentCount: students.length,
        };
      }),
    );
  },
});

export const assignTeacherToGroup = mutation({
  args: { groupId: v.id("groups"), teacherUserId: v.optional(v.id("users")) },
  handler: async (ctx, args) => {
    await requireRole(ctx, "superadmin");
    const group = await ctx.db.get(args.groupId);
    if (!group) throw new ConvexError("Guruh topilmadi");
    if (args.teacherUserId) {
      const teacher = await ctx.db.get(args.teacherUserId);
      if (!teacher || teacher.role !== "teacher") {
        throw new ConvexError("Bog'cha opa topilmadi");
      }
    }
    await ctx.db.patch(args.groupId, { teacherId: args.teacherUserId });
  },
});
