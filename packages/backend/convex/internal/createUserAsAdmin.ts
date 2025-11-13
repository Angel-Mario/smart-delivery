// convex/users/createUserAsAdmin.ts
import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { internalMutation } from "../_generated/server";

export const createUserAsAdmin = internalMutation({
  args: {
    email: v.string(),
    secret: v.string(), // <-- hash ya calculado
    role: v.union(v.literal("admin"), v.literal("delivery"), v.literal("")),
    name: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userAuthId = await getAuthUserId(ctx);
    if (!userAuthId) throw new Error("Unauthorized");

    const user = await ctx.db.get(userAuthId);
    if (!user || user.role !== "admin") {
      throw new Error("Only admin users can create new accounts");
    }

    const existingUser = await ctx.db
      .query("users")
      .withIndex("email", (q) => q.eq("email", args.email))
      .unique();
    if (existingUser) throw new Error("User already exists");

    const userId = await ctx.db.insert("users", {
      email: args.email,
      name: args.name ?? "",
      role: args.role,
    });

    await ctx.db.insert("authAccounts", {
      provider: "password",
      providerAccountId: args.email,
      userId,
      secret: args.secret,
    });

    return userId;
  },
});
