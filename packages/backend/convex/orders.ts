import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const getOrders = query({
  async handler(ctx) {
    return await ctx.db.query("orders").order("desc").collect();
  },
});

export const getOrderById = query({
  args: { orderId: v.id("orders") },
  async handler(ctx, args) {
    return await ctx.db.get(args.orderId);
  },
});

export const getOrdersByStatus = query({
  args: {
    status: v.union(
      v.literal("pending"),
      v.literal("confirmed"),
      v.literal("ready"),
      v.literal("in_transit"),
      v.literal("delivered"),
      v.literal("cancelled")
    ),
  },
  async handler(ctx, args) {
    return await ctx.db
      .query("orders")
      .withIndex("by_status", (q) => q.eq("status", args.status))
      .collect();
  },
});

export const getDeliveryOrders = query({
  async handler(ctx) {
    const userId = await getAuthUserId(ctx);
    if(!userId) return []
    return await ctx.db
      .query("orders")
      .withIndex("by_deliveryId", (q) =>
        q.eq("assignedDeliveryId", userId)
      )
      .collect();
  },
});

export const createOrder = mutation({
  args: {
    customerName: v.string(),
    customerEmail: v.string(),
    customerPhone: v.string(),
    deliveryAddress: v.string(),
    items: v.array(
      v.object({
        productId: v.id("products"),
        quantity: v.number(),
        price: v.number(),
      })
    ),
    totalAmount: v.number(),
  },
  async handler(ctx, args) {
    console.log("Creacion de ORden iniciadas");
    // Validar que todos los productos existan y tengan suficiente stock
    for (const item of args.items) {
      const product = await ctx.db.get(item.productId);
      if (!product)
        throw new Error(`Producto no encontrado: ${item.productId}`);
      if (product.quantity < item.quantity) {
        throw new Error(
          `Stock insuficiente para ${product.name}. Stock disponible: ${product.quantity}, solicitado: ${item.quantity}`
        );
      }
    }

    // Descontar el stock de cada producto
    for (const item of args.items) {
      const product = await ctx.db.get(item.productId);
      if (product) {
        await ctx.db.patch(item.productId, {
          quantity: product.quantity - item.quantity,
          updatedAt: Date.now(),
        });
      }
    }

    const orderNumber = `ORD-${Date.now()}`;
    return await ctx.db.insert("orders", {
      orderNumber,
      status: "pending",
      items: args.items,
      customerName: args.customerName,
      customerEmail: args.customerEmail,
      customerPhone: args.customerPhone,
      deliveryAddress: args.deliveryAddress,
      totalAmount: args.totalAmount,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
  },
});

export const updateOrderStatus = mutation({
  args: {
    orderId: v.id("orders"),
    status: v.union(
      v.literal("pending"),
      v.literal("confirmed"),
      v.literal("ready"),
      v.literal("in_transit"),
      v.literal("delivered"),
      v.literal("cancelled")
    ),
  },
  async handler(ctx, args) {
    const order = await ctx.db.get(args.orderId);
    if (!order) throw new Error("Order not found");

    const updateData: any = {
      status: args.status,
      updatedAt: Date.now(),
    };

    if (args.status === "delivered") {
      updateData.deliveredAt = Date.now();
    }

    return await ctx.db.patch(args.orderId, updateData);
  },
});

export const assignDelivery = mutation({
  args: {
    orderId: v.id("orders"),
    deliveryPersonId: v.id("users"),
  },
  async handler(ctx, args) {
    const order = await ctx.db.get(args.orderId);
    if (!order) throw new Error("Order not found");

    return await ctx.db.patch(args.orderId, {
      assignedDeliveryId: args.deliveryPersonId,
      status: "confirmed",
      updatedAt: Date.now(),
    });
  },
});

export const updateOrder = mutation({
  args: {
    orderId: v.id("orders"),
    customerName: v.optional(v.string()),
    customerEmail: v.optional(v.string()),
    customerPhone: v.optional(v.string()),
    deliveryAddress: v.optional(v.string()),
    totalAmount: v.optional(v.number()),
    status: v.union(
      v.literal("pending"),
      v.literal("confirmed"),
      v.literal("ready"),
      v.literal("in_transit"),
      v.literal("delivered"),
      v.literal("cancelled")
    ),
  },
  async handler(ctx, args) {
    console.log("Actualizando orden...", args);

    const { orderId, ...updates } = args;
    const order = await ctx.db.get(orderId);
    if (!order) throw new Error("Order not found");

    return await ctx.db.patch(orderId, {
      ...updates,
      updatedAt: Date.now(),
    });
  },
});

export const deleteOrder = mutation({
  args: { orderId: v.id("orders") },
  async handler(ctx, args) {
    await ctx.db.delete(args.orderId);
  },
});
