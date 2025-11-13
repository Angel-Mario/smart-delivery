import { getAuthSessionId, getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";
import { Id } from "./_generated/dataModel";
// import { randomBytes } from "crypto";
import { action, mutation, query } from "./_generated/server";

export const currentUser = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) {
      return null;
    }
    return await ctx.db.get(userId);
  },
});

export const currentSession = query({
  args: {},
  handler: async (ctx) => {
    const sessionId = await getAuthSessionId(ctx);
    if (sessionId === null) {
      return null;
    }
    return await ctx.db.get(sessionId);
  },
});

export const deleteUser = mutation({
  args: {
    userId: v.id("users"),
  },
  async handler(ctx, args) {
    return await ctx.db.delete(args.userId);
  },
});

export const getUsers = query({
  async handler(ctx) {
    return await ctx.db.query("users").collect();
  },
});

export const getUserById = query({
  args: { id: v.id("users") },
  handler: async (ctx, { id }) => {
    const user = await ctx.db.get(id);

    return user; // null si no existe
  },
});

export const createUser = action({
  args: {
    email: v.string(),
    name: v.string(),
    role: v.union(v.literal("admin"), v.literal("delivery")),
  },
  handler: async (ctx, args): Promise<{ userId: string; password: string }> => {
    return await ctx.runAction(
      internal.internal.createUserAsAdminAction.createUserAsAdminAction,
      {
        email: args.email,
        name: args.name,
        role: args.role,
      }
    );
  },
});
