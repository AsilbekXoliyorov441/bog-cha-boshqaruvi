import { query } from "./_generated/server";
import { v } from "convex/values";
import { requireRole } from "./lib/guard";
import { monthRange } from "./lib/dates";

export const getMyChild = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireRole(ctx, "parent");
    return await ctx.db
      .query("students")
      .withIndex("by_parent", (q) => q.eq("parentUserId", user._id))
      .unique();
  },
});

export const getMyChildAttendanceMonth = query({
  args: { year: v.number(), month: v.number() },
  handler: async (ctx, args) => {
    const user = await requireRole(ctx, "parent");
    const student = await ctx.db
      .query("students")
      .withIndex("by_parent", (q) => q.eq("parentUserId", user._id))
      .unique();
    if (!student) return { student: null, records: [] };

    const { start, endExclusive } = monthRange(args.year, args.month);
    const records = await ctx.db
      .query("attendanceRecords")
      .withIndex("by_student_date", (q) =>
        q.eq("studentId", student._id).gte("date", start).lt("date", endExclusive),
      )
      .collect();
    return { student, records };
  },
});
