"use client";

import { api } from "@my-better-t-app/backend/convex/_generated/api";
import { useAction, useMutation, useQuery } from "convex/react";
import { useState } from "react";
import ProductsTable from "./_components/ProductsTable";

export default function Page() {
  const products = useQuery(api.products.getProducts) || [];

  const deleteProduct = useMutation(api.products.deleteProduct);

  async function handleDelete(ids: any[]) {
    await Promise.all(ids.map((id) => deleteProduct({ productId: id })));
  }

  return (
    <div className="w-full">
      <ProductsTable
        onDeleteProducts={handleDelete}
        products={products ?? []}
      />
    </div>
  );
}

// }
// <CreateProductDialog onOpenChange={setIsCreateOpen} open={isCreateOpen} />;

{
  /* <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-white">Products</h1>
        <Button
          className="bg-blue-600 hover:bg-blue-700"
          onClick={() => setIsCreateOpen(true)}
        >
          <Plus className="h-4 w-4 mr-2" />
          New Product
        </Button>
      </div> */
}
