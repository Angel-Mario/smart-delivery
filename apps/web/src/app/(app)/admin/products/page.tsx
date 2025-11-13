"use client";

import { api } from "@my-better-t-app/backend/convex/_generated/api";
import { useQuery } from "convex/react";
import { Plus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CreateProductDialog } from "./_components/CreatePoductDialog";
import { ProductsTable } from "./_components/ProductsTable";

export default function ProductsPage() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const products = useQuery(api.products.getProducts) || [];

  return (
    <div className="p-6 md:p-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-white">Products</h1>
        <Button
          className="bg-blue-600 hover:bg-blue-700"
          onClick={() => setIsCreateOpen(true)}
        >
          <Plus className="h-4 w-4 mr-2" />
          New Product
        </Button>
      </div>

      <Card className="bg-slate-800 border-slate-700">
        <ProductsTable products={products} />
      </Card>

      <CreateProductDialog onOpenChange={setIsCreateOpen} open={isCreateOpen} />
    </div>
  );
}
