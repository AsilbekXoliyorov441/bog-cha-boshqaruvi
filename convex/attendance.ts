import { mutation, query } from "./_generated/server";
import { v, ConvexError } from "convex/values";
import { requireUser } from "./lib/guard";
import { todayISO, isWeekday, monthRange } from "./lib/dates";
import type { Doc, Id } from "./_generated/dataModel";
import type { QueryCtx, MutationCtx } from "./_generated/server";

async function requireGroupAccess(
  ctx: QueryCtx | MutationCtx,
  groupId: Id<"groups">,
): Promise<{ user: Doc<"users">; group: Doc<"groups"> }> {
  const user = await requireUser(ctx);
  const group = await ctx.db.get(groupId);
  if (!group) throw new ConvexError("Guruh topilmadi");
  if (user.role === "superadmin") return { user, group };
  if (user.role === "teacher" && group.teacherId === user._id) return { user, group };
  throw new ConvexError("Ruxsat yo'q");
}

export const listMyGroups = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireUser(ctx);
    if (user.role !== "teacher") throw new ConvexError("Ruxsat yo'q");
    return await ctx.db
      .query("groups")
      .withIndex("by_teacher", (q) => q.eq("teacherId", user._id))
      .collect();
  },
});

export const getGroupRoster = query({
  args: { groupId: v.id("groups") },
  handler: async (ctx, args) => {
    const { group } = await requireGroupAccess(ctx, args.groupId);
    const students = await ctx.db
      .query("students")
      .withIndex("by_group", (q) => q.eq("groupId", args.groupId))
      .collect();
    return { group, students };
  },
});

export const getGroupAttendanceMonth = query({
  args: { groupId: v.id("groups"), year: v.number(), month: v.number() },
  handler: async (ctx, args) => {
    await requireGroupAccess(ctx, args.groupId);
    const { start, endExclusive } = monthRange(args.year, args.month);
    const days = await ctx.db
      .query("attendanceDays")
      .withIndex("by_group_date", (q) =>
        q.eq("groupId", args.groupId).gte("date", start).lt("date", endExclusive),
      )
      .collect();
    const records = await ctx.db
      .query("attendanceRecords")
      .withIndex("by_group_date", (q) =>
        q.eq("groupId", args.groupId).gte("date", start).lt("date", endExclusive),
      )
      .collect();
    return { days, records };
  },
});

export const openOrGetAttendanceDay = mutation({
  args: { groupId: v.id("groups") },
  handler: async (ctx, args): Promise<Doc<"attendanceDays">> => {
    const { user } = await requireGroupAccess(ctx, args.groupId);
    if (user.role !== "teacher") throw new ConvexError("Faqat bog'cha opa yo'qlama ochishi mumkin");
    const date = todayISO();
    if (!isWeekday(date)) throw new ConvexError("Dam olish kuni yo'qlama ochilmaydi");

    const existing = await ctx.db
      .query("attendanceDays")
      .withIndex("by_group_date", (q) => q.eq("groupId", args.groupId).eq("date", date))
      .unique();
    if (existing) return existing;

    const dayId = await ctx.db.insert("attendanceDays", {
      groupId: args.groupId,
      date,
      status: "open",
      openedBy: user._id,
      openedAt: Date.now(),
    });

    const students = await ctx.db
      .query("students")
      .withIndex("by_group", (q) => q.eq("groupId", args.groupId))
      .collect();
    for (const student of students) {
      await ctx.db.insert("attendanceRecords", {
        attendanceDayId: dayId,
        groupId: args.groupId,
        studentId: student._id,
        date,
        status: "unmarked",
      });
    }

    return (await ctx.db.get(dayId))!;
  },
});

export const markAttendance = mutation({
  args: {
    attendanceRecordId: v.id("attendanceRecords"),
    status: v.union(v.literal("present"), v.literal("absent")),
    comment: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const record = await ctx.db.get(args.attendanceRecordId);
    if (!record) throw new ConvexError("Yozuv topilmadi");
    const { user } = await requireGroupAccess(ctx, record.groupId);
    if (user.role !== "teacher") throw new ConvexError("Faqat bog'cha opa yo'qlama qilishi mumkin");

    const day = await ctx.db.get(record.attendanceDayId);
    if (!day || day.status === "closed") {
      throw new ConvexError("Bu kun yopilgan, o'zgartirib bo'lmaydi");
    }
    const comment = args.comment?.trim();
    if (args.status === "absent" && !comment) {
      throw new ConvexError("Sababini yozing");
    }

    await ctx.db.patch(args.attendanceRecordId, {
      status: args.status,
      comment: args.status === "absent" ? comment : undefined,
      markedBy: user._id,
      markedAt: Date.now(),
    });
  },
});

export const closeAttendanceDay = mutation({
  args: { attendanceDayId: v.id("attendanceDays") },
  handler: async (ctx, args) => {
    const day = await ctx.db.get(args.attendanceDayId);
    if (!day) throw new ConvexError("Kun topilmadi");
    const { user } = await requireGroupAccess(ctx, day.groupId);
    if (user.role !== "teacher") throw new ConvexError("Faqat bog'cha opa yo'qlamani yakunlashi mumkin");
    if (day.status === "closed") return;

    const records = await ctx.db
      .query("attendanceRecords")
      .withIndex("by_day", (q) => q.eq("attendanceDayId", args.attendanceDayId))
      .collect();

    const unmarked = records.filter((r) => r.status === "unmarked");
    if (unmarked.length > 0) {
      const names = await Promise.all(
        unmarked.map(async (r) => {
          const student = await ctx.db.get(r.studentId);
          return student?.fullName ?? "?";
        }),
      );
      throw new ConvexError(`Belgilanmagan o'quvchilar bor: ${names.join(", ")}`);
    }

    await ctx.db.patch(args.attendanceDayId, {
      status: "closed",
      closedBy: user._id,
      closedAt: Date.now(),
    });

    const absentees = records.filter((r) => r.status === "absent");
    const group = await ctx.db.get(day.groupId);
    for (const rec of absentees) {
      const student = await ctx.db.get(rec.studentId);
      if (!student) continue;
      await ctx.db.insert("notifications", {
        recipientUserId: student.parentUserId,
        type: "absence",
        title: `${student.fullName} bugun bog'chaga kelmadi`,
        body: rec.comment
          ? `Sabab: ${rec.comment}`
          : `${group?.name ?? ""} guruhi, ${day.date}`,
        studentId: student._id,
        attendanceRecordId: rec._id,
        read: false,
        createdAt: Date.now(),
      });
    }
  },
});
