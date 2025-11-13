import { authTables } from "@convex-dev/auth/server";
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  ...authTables,
  //default users schema
  users: defineTable({
    email: v.optional(v.string()),
    image: v.optional(v.string()),
    name: v.optional(v.string()),
    role: v.optional(
      v.union(v.literal("admin"), v.literal("delivery"), v.literal(""))
    ),
  }).index("email", ["email"]),

  todos: defineTable({
    text: v.string(),
    completed: v.boolean(),
  }),

  products: defineTable({
    name: v.string(),
    description: v.string(),
    sku: v.string(),
    price: v.number(),
    quantity: v.number(),
    category: v.string(),
    imageStorageId: v.optional(v.id("_storage")),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_sku", ["sku"]),

  orders: defineTable({
    orderNumber: v.string(),
    status: v.union(
      v.literal("pending"),
      v.literal("confirmed"),
      v.literal("ready"),
      v.literal("in_transit"),
      v.literal("delivered"),
      v.literal("cancelled")
    ),
    items: v.array(
      v.object({
        productId: v.id("products"),
        quantity: v.number(),
        price: v.number(),
      })
    ),
    customerName: v.string(),
    customerEmail: v.string(),
    customerPhone: v.string(),
    deliveryAddress: v.string(),
    totalAmount: v.number(),
    assignedDeliveryId: v.optional(v.id("users")),
    createdAt: v.number(),
    updatedAt: v.number(),
    deliveredAt: v.optional(v.number()),
  })
    .index("by_status", ["status"])
    .index("by_deliveryId", ["assignedDeliveryId"])
    .index("by_orderNumber", ["orderNumber"]),

  deliveryHistory: defineTable({
    orderId: v.id("orders"),
    deliveryPersonId: v.id("users"),
    status: v.string(),
    location: v.optional(v.string()),
    notes: v.optional(v.string()),
    timestamp: v.number(),
  })
    .index("by_orderId", ["orderId"])
    .index("by_deliveryPersonId", ["deliveryPersonId"]),
});
