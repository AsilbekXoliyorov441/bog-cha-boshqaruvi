import { internalAction, internalQuery } from "./_generated/server";
import { internal } from "./_generated/api";
import { v } from "convex/values";
import { createAccount } from "@convex-dev/auth/server";

export const superadminExists = internalQuery({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db
      .query("users")
      .withIndex("by_role", (q) => q.eq("role", "superadmin"))
      .first();
    return existing !== null;
  },
});

// Idempotent: run once via
// npx convex run seed:seedSuperadmin '{"fullName":"Bosh administrator","username":"admin","password":"..."}'
export const seedSuperadmin = internalAction({
  args: {
    fullName: v.string(),
    username: v.string(),
    password: v.string(),
  },
  handler: async (ctx, args) => {
    const exists = await ctx.runQuery(internal.seed.superadminExists, {});
    if (exists) {
      return { created: false as const, reason: "Superadmin allaqachon mavjud" };
    }
    const email = `${args.username}@bogcha.local`;
    const { user } = await createAccount(ctx, {
      provider: "password-custom",
      account: { id: email, secret: args.password },
      profile: {
        email,
        name: args.fullName,
        username: args.username,
        role: "superadmin" as const,
      },
    });
    return { created: true as const, userId: user._id, username: args.username };
  },
});
