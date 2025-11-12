import { getAuthUserId } from "@convex-dev/auth/server";
import bcrypt from "bcryptjs";
import { v } from "convex/values";
import { internalMutation } from "../_generated/server";

export const createUserAsAdmin = internalMutation({
  args: {
    email: v.string(),
    password: v.string(),
    role: v.union(v.literal("admin"), v.literal("delivery"), v.literal("")),
    name: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    console.log("Creating user as admin:", args);
    const adminUser = await ctx.auth.getUserIdentity();
    console.log("UserIdentity", adminUser);
    if (!adminUser) throw new Error("Unauthorized");
    // ✅ Verifica si el usuario autenticado es admin

    const userAuthId = await getAuthUserId(ctx);
    console.log("userAuthId", userAuthId);
    if (!userAuthId) throw new Error("Unauthorized");

    // busca al usuario con id authUserId
    // obtener el usuario desde la tabla users
    const user = await ctx.db.get(userAuthId);
    if (!user) throw new Error("User not found");

    if (user.role !== "admin") {
      throw new Error("Only admin users can create new accounts");
    }

    // ✅ Verifica si ya existe
    const existingUser = await ctx.db
      .query("users")
      .withIndex("email", (q) => q.eq("email", args.email))
      .unique();

    if (existingUser) throw new Error("User already exists");

    // // ✅ Crea el usuario
    const userId = await ctx.db.insert("users", {
      email: args.email,
      name: args.name ?? "",
      role: args.role,
    });

    // ✅ Llama a la internalAction para obtener el hash
    const { secret } = await ctx.runAction(internal.hashPassword, {
      password: args.password,
    });

    // ✅ Crea la cuenta auth
    await ctx.db.insert("authAccounts", {
      provider: "password",
      providerAccountId: args.email,
      userId,
      secret,
    });

    return userId;
  },
});

// convex/internal/registerWithPassword.ts
// import { action } from "../_generated/server";
// import { v } from "convex/values";
// import { store } from "../auth";
// import { Password } from "@convex-dev/auth/providers/Password";

// export const registerWithPassword = action({
//   args: {
//     email: v.string(),
//     password: v.string(),
//     name: v.optional(v.string()),
//   },
//   handler: async (ctx, { email, password, name }) => {
//     const identity = await ctx.auth.getUserIdentity();
//     if (!identity || identity.role !== "admin") {
//       throw new Error("No autorizado");
//     }

//     const provider = new Password();
//     const result = await provider.createUser(store, {
//       email,
//       password,
//       name,
//     });

//     return result;
//   },
// });
