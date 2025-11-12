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

// export const createUserWithAuth = mutation({
//   args: {
//     email: v.string(),
//     password: v.string(),
//     name: v.optional(v.string()),
//   },
//   handler: async (ctx, args) => {
//     const identity = await ctx.auth.getUserIdentity();
//     if (!identity || identity.role !== "admin")
//       throw new Error("No autorizado");

//     ctx.runMutation(internal);
//     return user;
//   },
// });

export const createUser = action({
  args: {
    email: v.string(),
    name: v.string(),
    role: v.union(v.literal("admin"), v.literal("delivery")),
  },
  handler: async (ctx, args) => {
    await ctx.runMutation(
      internal.internal.createUserAsAdmin.createUserAsAdmin,
      {
        email: args.email,
        name: args.name,
        role: args.role,
        password: "Admin1234!*",
      }
    );
  },
});

// export const createUser = mutation({
//   args: {
//     email: v.string(),
//     name: v.string(),
//     role: v.union(v.literal("admin"), v.literal("delivery")),
//   },
//   async handler(ctx, args) {
//     // Generate a secure random password that satisfies common requirements
//     function generatePassword(len = 12) {
//       // const upper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
//       // const lower = "abcdefghijklmnopqrstuvwxyz";
//       // const digits = "0123456789";
//       // const specials = "!@#$%^&*()_-+=<>?";
//       // const all = upper + lower + digits + specials;

//       // // ensure at least one of each required type
//       // const pwd = [] as string[];
//       // pwd.push(upper[randomBytes(1)[0] % upper.length]);
//       // pwd.push(lower[randomBytes(1)[0] % lower.length]);
//       // pwd.push(digits[randomBytes(1)[0] % digits.length]);
//       // pwd.push(specials[randomBytes(1)[0] % specials.length]);

//       // while (pwd.length < len) {
//       //   pwd.push(all[randomBytes(1)[0] % all.length]);
//       // }

//       // // simple shuffle
//       // for (let i = pwd.length - 1; i > 0; i--) {
//       //   const j = randomBytes(1)[0] % (i + 1);
//       //   const t = pwd[i];
//       //   pwd[i] = pwd[j];
//       //   pwd[j] = t;
//       // }
//       // return pwd.join("");
//       return "Admin1234!*";
//     }

//     const password = generatePassword(12);

//     // Insert the user document
//     const id = await ctx.db.insert("users", {
//       email: args.email,
//       name: args.name,
//       role: args.role,
//     });

//     // Try to register the password credential with Convex Auth's store.
//     // The exact store API can vary between versions; attempt several likely method names
//     // and fail silently if none exist. We still return the generated password so
//     // the caller can use it to sign in or communicate it to the user.
//     try {
//       const anyStore = store as any;

//       if (typeof anyStore.createPassword === "function") {
//         // signature: createPassword(userId, password)
//         await anyStore.createPassword(id, password);
//       } else if (typeof anyStore.createUserWithPassword === "function") {
//         // signature: createUserWithPassword({ userId, password, email? })
//         await anyStore.createUserWithPassword({
//           userId: id,
//           password,
//           email: args.email,
//         });
//       } else if (typeof anyStore.setPassword === "function") {
//         // signature: setPassword(userId, password)
//         await anyStore.setPassword(id, password);
//       } else if (typeof anyStore.create === "function") {
//         // generic create hook: create(type, payload)
//         try {
//           await anyStore.create("password", {
//             userId: id,
//             password,
//             email: args.email,
//           });
//         } catch (e) {
//           // ignore
//         }
//       } else if (typeof anyStore.createCredential === "function") {
//         await anyStore.createCredential(id, "password", { password });
//       }
//     } catch (e) {
//       // If the store call fails, we don't want to block user creation. Log to console
//       // so developers can notice and fix integration issues during development.
//       // eslint-disable-next-line no-console
//       console.error("Failed to register password with auth store:", e);
//     }

//     // Return both the inserted id and the plaintext password so the caller can
//     // display or communicate it (ensure you handle this securely in production).
//     return { id, password };
//   },
// });
