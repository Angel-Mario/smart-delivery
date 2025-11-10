import { Password } from "@convex-dev/auth/providers/Password";
import { convexAuth } from "@convex-dev/auth/server";

export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
  providers: [Password],
});

// import { convexAuth } from "@convex-dev/auth/server";

// export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
//   providers: [Password],
//   // callbacks: {
//   //   // `args.type` is one of "oauth" | "email" | "phone" | "credentials" | "verification"
//   //   // `args.provider` is the currently used provider config
//   //   async createOrUpdateUser(ctx: MutationCtx, args) {
//   //     if (args.existingUserId) {
//   //       // Optionally merge updated fields into the existing user object here
//   //       return args.existingUserId;
//   //     }
//   //     // Implement your own user creation:
//   //     return ctx.db.insert('users', { ...args.profile });
//   //   },
//   // },
// });
