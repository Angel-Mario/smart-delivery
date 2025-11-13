"use client";

import { api } from "@my-better-t-app/backend/convex/_generated/api";
import type { Doc } from "@my-better-t-app/backend/convex/_generated/dataModel";
import { useMutation } from "convex/react";
import type React from "react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function EditProductDialog({
  product,
  open,
  onOpenChange,
}: {
  product: Doc<"products">;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const updateProduct = useMutation(api.products.updateProduct);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: product.name,
    description: product.description,
    price: product.price,
    quantity: product.quantity,
    category: product.category,
  });

  useEffect(() => {
    setFormData({
      name: product.name,
      description: product.description,
      price: product.price,
      quantity: product.quantity,
      category: product.category,
    });
  }, [product]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await updateProduct({
        productId: product._id,
        name: formData.name,
        description: formData.description,
        price: formData.price,
        quantity: formData.quantity,
        category: formData.category,
      });
      onOpenChange(false);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog onOpenChange={onOpenChange} open={open}>
      <DialogContent className="max-w-lg bg-slate-800 border-slate-700 text-white">
        <DialogHeader>
          <DialogTitle>Edit Product</DialogTitle>
          <DialogDescription className="text-slate-400">
            Update product information
          </DialogDescription>
        </DialogHeader>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <Label className="text-slate-300">Product Name</Label>
            <Input
              className="bg-slate-700 border-slate-600 text-white"
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              required
              value={formData.name}
            />
          </div>

          <div>
            <Label className="text-slate-300">Description</Label>
            <Input
              className="bg-slate-700 border-slate-600 text-white"
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              value={formData.description}
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label className="text-slate-300">Category</Label>
              <Input
                className="bg-slate-700 border-slate-600 text-white"
                onChange={(e) =>
                  setFormData({ ...formData, category: e.target.value })
                }
                required
                value={formData.category}
              />
            </div>
            <div>
              <Label className="text-slate-300">Price</Label>
              <Input
                className="bg-slate-700 border-slate-600 text-white"
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    price: Number.parseFloat(e.target.value),
                  })
                }
                required
                step="0.01"
                type="number"
                value={formData.price}
              />
            </div>
            <div>
              <Label className="text-slate-300">Quantity</Label>
              <Input
                className="bg-slate-700 border-slate-600 text-white"
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    quantity: Number.parseInt(e.target.value),
                  })
                }
                required
                type="number"
                value={formData.quantity}
              />
            </div>
          </div>

          <div className="flex gap-2 justify-end pt-4">
            <Button
              onClick={() => onOpenChange(false)}
              type="button"
              variant="outline"
            >
              Cancel
            </Button>
            <Button
              className="bg-blue-600 hover:bg-blue-700"
              disabled={isLoading}
              type="submit"
            >
              Save Changes
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
