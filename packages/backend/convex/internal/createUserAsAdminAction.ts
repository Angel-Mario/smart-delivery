import { v } from "convex/values";
import { internal } from "../_generated/api";
import { internalAction } from "../_generated/server";

export const createUserAsAdminAction = internalAction({
  args: {
    email: v.string(),
    role: v.union(v.literal("admin"), v.literal("delivery"), v.literal("")),
    name: v.optional(v.string()),
  },
  handler: async (ctx, args): Promise<{ userId: string; password: string }> => {
    // 1️⃣ Hashea la contraseña
    const { secret, password } = await ctx.runAction(
      internal.internal.hashPassword.hashPassword,
      {}
    );
    const { email, role, name } = args;
    // 2️⃣ Llama a la mutation real (sin bcrypt)
    const userId: string = await ctx.runMutation(
      internal.internal.createUserAsAdmin.createUserAsAdmin,
      {
        email,
        role,
        name,
        secret,
      }
    );

    return { userId, password };
  },
});
