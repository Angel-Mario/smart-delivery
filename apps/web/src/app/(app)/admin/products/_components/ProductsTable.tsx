"use client";

import { api } from "@my-better-t-app/backend/convex/_generated/api";
import type { Doc } from "@my-better-t-app/backend/convex/_generated/dataModel";
import { useMutation } from "convex/react";
import { Edit2, Trash2 } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EditProductDialog } from "./EditProductDialog";

export function ProductsTable({ products }: { products: Doc<"products">[] }) {
  const [editingProduct, setEditingProduct] = useState<Doc<"products"> | null>(
    null
  );
  const deleteProduct = useMutation(api.products.deleteProduct);

  const handleDelete = async (productId: string) => {
    if (confirm("Are you sure?")) {
      await deleteProduct({ productId: productId as any });
    }
  };

  const getStockStatus = (quantity: number) => {
    if (quantity === 0)
      return { color: "bg-red-500/10 text-red-400", label: "Out of Stock" };
    if (quantity < 5)
      return { color: "bg-yellow-500/10 text-yellow-400", label: "Low Stock" };
    return { color: "bg-green-500/10 text-green-400", label: "In Stock" };
  };

  return (
    <>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="border-slate-700">
              <TableHead className="text-slate-300">SKU</TableHead>
              <TableHead className="text-slate-300">Product Name</TableHead>
              <TableHead className="text-slate-300">Category</TableHead>
              <TableHead className="text-slate-300">Price</TableHead>
              <TableHead className="text-slate-300">Stock</TableHead>
              <TableHead className="text-slate-300">Status</TableHead>
              <TableHead className="text-slate-300">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.length === 0 ? (
              <TableRow>
                <TableCell
                  className="text-center text-slate-500 py-8"
                  colSpan={7}
                >
                  No products found
                </TableCell>
              </TableRow>
            ) : (
              products.map((product) => {
                const stockStatus = getStockStatus(product.quantity);
                return (
                  <TableRow
                    className="border-slate-700 hover:bg-slate-700/50"
                    key={product._id}
                  >
                    <TableCell className="text-white font-mono text-sm">
                      {product.sku}
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="text-white font-medium">{product.name}</p>
                        <p className="text-slate-400 text-sm">
                          {product.description}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell className="text-slate-300">
                      {product.category}
                    </TableCell>
                    <TableCell className="text-white font-semibold">
                      ${product.price}
                    </TableCell>
                    <TableCell className="text-white">
                      {product.quantity} units
                    </TableCell>
                    <TableCell>
                      <Badge className={`${stockStatus.color} border-0`}>
                        {stockStatus.label}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button
                          className="text-blue-400 hover:text-blue-300"
                          onClick={() => setEditingProduct(product)}
                          size="sm"
                          variant="ghost"
                        >
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button
                          className="text-red-400 hover:text-red-300"
                          onClick={() => handleDelete(product._id)}
                          size="sm"
                          variant="ghost"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {editingProduct && (
        <EditProductDialog
          onOpenChange={(open) => !open && setEditingProduct(null)}
          open={!!editingProduct}
          product={editingProduct}
        />
      )}
    </>
  );
}
