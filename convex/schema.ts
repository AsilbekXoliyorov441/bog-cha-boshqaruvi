import { defineSchema, defineTable } from "convex/server";
import { authTables } from "@convex-dev/auth/server";
import { v } from "convex/values";

export default defineSchema({
  ...authTables,

  users: defineTable({
    name: v.optional(v.string()),
    image: v.optional(v.string()),
    email: v.optional(v.string()), // synthetic "<username>@bogcha.local"
    emailVerificationTime: v.optional(v.number()),
    phone: v.optional(v.string()),
    phoneVerificationTime: v.optional(v.number()),
    isAnonymous: v.optional(v.boolean()),
    username: v.optional(v.string()), // raw login shown to admin/teacher/parent
    role: v.optional(
      v.union(v.literal("superadmin"), v.literal("teacher"), v.literal("parent")),
    ),
  })
    .index("email", ["email"])
    .index("phone", ["phone"])
    .index("by_username", ["username"])
    .index("by_role", ["role"]),

  groups: defineTable({
    name: v.string(),
    teacherId: v.optional(v.id("users")),
    createdAt: v.number(),
  }).index("by_teacher", ["teacherId"]),

  students: defineTable({
    fullName: v.string(),
    birthDate: v.optional(v.string()),
    groupId: v.optional(v.id("groups")),
    parentUserId: v.id("users"),
  })
    .index("by_group", ["groupId"])
    .index("by_parent", ["parentUserId"]),

  attendanceDays: defineTable({
    groupId: v.id("groups"),
    date: v.string(), // "YYYY-MM-DD", Asia/Tashkent
    status: v.union(v.literal("open"), v.literal("closed")),
    openedBy: v.id("users"),
    openedAt: v.number(),
    closedBy: v.optional(v.id("users")),
    closedAt: v.optional(v.number()),
  }).index("by_group_date", ["groupId", "date"]),

  attendanceRecords: defineTable({
    attendanceDayId: v.id("attendanceDays"),
    groupId: v.id("groups"),
    studentId: v.id("students"),
    date: v.string(),
    status: v.union(v.literal("unmarked"), v.literal("present"), v.literal("absent")),
    comment: v.optional(v.string()),
    markedBy: v.optional(v.id("users")),
    markedAt: v.optional(v.number()),
  })
    .index("by_day", ["attendanceDayId"])
    .index("by_student_date", ["studentId", "date"])
    .index("by_group_date", ["groupId", "date"]),

  notifications: defineTable({
    recipientUserId: v.id("users"),
    type: v.literal("absence"),
    title: v.string(),
    body: v.string(),
    studentId: v.optional(v.id("students")),
    attendanceRecordId: v.optional(v.id("attendanceRecords")),
    read: v.boolean(),
    createdAt: v.number(),
  })
    .index("by_recipient", ["recipientUserId"])
    .index("by_recipient_read", ["recipientUserId", "read"]),
});
