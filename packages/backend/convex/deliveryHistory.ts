import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const addDeliveryHistory = mutation({
  args: {
    orderId: v.id("orders"),
    deliveryPersonId: v.id("users"),
    status: v.string(),
    location: v.optional(v.string()),
    notes: v.optional(v.string()),
  },
  async handler(ctx, args) {
    return await ctx.db.insert("deliveryHistory", {
      orderId: args.orderId,
      deliveryPersonId: args.deliveryPersonId,
      status: args.status,
      location: args.location,
      notes: args.notes,
      timestamp: Date.now(),
    });
  },
});

export const getDeliveryHistory = query({
  args: { orderId: v.id("orders") },
  async handler(ctx, args) {
    return await ctx.db
      .query("deliveryHistory")
      .withIndex("by_orderId", (q) => q.eq("orderId", args.orderId))
      .collect();
  },
});
