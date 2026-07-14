import { Password } from "@convex-dev/auth/providers/Password";
import { convexAuth } from "@convex-dev/auth/server";
import { ConvexError } from "convex/values";

// Every real account (superadmin/teacher/parent) is provisioned server-side via
// `createAccount(...)` inside actions gated by `requireRole("superadmin")` — that
// path writes profile fields directly and never runs this callback. This callback
// only fires for the client-callable `signIn` action's own "signUp" flow, which our
// frontend never uses (no sign-up form exists). To make sure that path can never be
// abused to self-assign an elevated role, it hardcodes role to "parent" and ignores
// any role passed in params.
const Login = Password({
  id: "password-custom",
  profile(params) {
    return {
      email: params.email as string,
      name: params.name as string,
      role: "parent" as const,
    };
  },
  validatePasswordRequirements: (password: string) => {
    if (typeof password !== "string" || password.length < 6) {
      throw new ConvexError("Parol kamida 6 ta belgi bo'lishi kerak");
    }
  },
});

export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
  providers: [Login],
});
