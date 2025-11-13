"use client";

import { api } from "@my-better-t-app/backend/convex/_generated/api";
import { useMutation } from "convex/react";
import type React from "react";
import { useState } from "react";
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

export function CreateProductDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const createProduct = useMutation(api.products.createProduct);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    sku: "",
    price: 0,
    quantity: 0,
    category: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await createProduct({
        name: formData.name,
        description: formData.description,
        sku: formData.sku,
        price: formData.price,
        quantity: formData.quantity,
        category: formData.category,
      });

      setFormData({
        name: "",
        description: "",
        sku: "",
        price: 0,
        quantity: 0,
        category: "",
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
          <DialogTitle>Create New Product</DialogTitle>
          <DialogDescription className="text-slate-400">
            Add a new product to your inventory
          </DialogDescription>
        </DialogHeader>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-slate-300">Product Name</Label>
              <Input
                className="bg-slate-700 border-slate-600 text-white"
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                placeholder="e.g., Laptop"
                required
                value={formData.name}
              />
            </div>
            <div>
              <Label className="text-slate-300">SKU</Label>
              <Input
                className="bg-slate-700 border-slate-600 text-white"
                onChange={(e) =>
                  setFormData({ ...formData, sku: e.target.value })
                }
                placeholder="e.g., SKU-001"
                required
                value={formData.sku}
              />
            </div>
          </div>

          <div>
            <Label className="text-slate-300">Description</Label>
            <Input
              className="bg-slate-700 border-slate-600 text-white"
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              placeholder="Product description"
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
                placeholder="e.g., Electronics"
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
                placeholder="0.00"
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
                placeholder="0"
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
              Create Product
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
