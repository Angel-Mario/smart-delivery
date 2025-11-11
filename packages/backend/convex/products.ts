import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const getProducts = query({
  async handler(ctx) {
    return await ctx.db.query("products").collect();
  },
});

export const getProductById = query({
  args: { productId: v.id("products") },
  async handler(ctx, args) {
    return await ctx.db.get(args.productId);
  },
});

export const createProduct = mutation({
  args: {
    name: v.string(),
    description: v.string(),
    sku: v.string(),
    price: v.number(),
    quantity: v.number(),
    category: v.string(),
  },
  async handler(ctx, args) {
    return await ctx.db.insert("products", {
      name: args.name,
      description: args.description,
      sku: args.sku,
      price: args.price,
      quantity: args.quantity,
      category: args.category,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
  },
});

export const updateProduct = mutation({
  args: {
    productId: v.id("products"),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
    price: v.optional(v.number()),
    quantity: v.optional(v.number()),
    category: v.optional(v.string()),
  },
  async handler(ctx, args) {
    const { productId, ...updates } = args;
    const product = await ctx.db.get(productId);
    if (!product) throw new Error("Product not found");

    return await ctx.db.patch(productId, {
      ...updates,
      updatedAt: Date.now(),
    });
  },
});

export const deleteProduct = mutation({
  args: { productId: v.id("products") },
  async handler(ctx, args) {
    await ctx.db.delete(args.productId);
  },
});
