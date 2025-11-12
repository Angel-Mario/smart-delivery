import bcrypt from "bcryptjs";
import { v } from "convex/values";
import { internalAction } from "../_generated/server";

export const hashPassword = internalAction({
  args: { password: v.string() },
  handler: async (ctx, { password }) => {
    const secret = await bcrypt.hash(password, 10);
    return secret;
  },
});
