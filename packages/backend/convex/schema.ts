import { authTables } from "@convex-dev/auth/server";
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  ...authTables,
  //default users schema
  users: defineTable({
    email: v.optional(v.string()),
    // emailVerificationTime: v.optional(v.float64()),
    image: v.optional(v.string()),
    // isAnonymous: v.optional(v.boolean()),
    name: v.optional(v.string()),
    // phone: v.optional(v.string()),
    // phoneVerificationTime: v.optional(v.float64()),
  }).index("email", ["email"]),
  todos: defineTable({
    text: v.string(),
    completed: v.boolean(),
  }),
});
