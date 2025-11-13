"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { api } from "@my-better-t-app/backend/convex/_generated/api";
import type { Doc } from "@my-better-t-app/backend/convex/_generated/dataModel";
import { useMutation } from "convex/react";
import * as React from "react";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import type z from "zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldContent,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { CreateProductSchema } from "@/schemas";

export function EditProductDialog({
  product,
  open,
  onOpenChange,
}: {
  product: Doc<"products">;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [selectedImage, setSelectedImage] = React.useState<File | null>(null);
  const [imagePreview, setImagePreview] = React.useState<string | null>(null);
  const generateUploadUrl = useMutation(api.products.generateUploadUrl);
  const updateProduct = useMutation(api.products.updateProduct);
  const form = useForm<z.infer<typeof CreateProductSchema>>({
    resolver: zodResolver(CreateProductSchema),
    defaultValues: {
      name: product.name,
      description: product.description,
      sku: product.sku ?? "",
      price: product.price,
      quantity: product.quantity,
      category: product.category,
    },
  });

  useEffect(() => {
    form.reset({
      name: product.name,
      description: product.description,
      sku: product.sku ?? "",
      price: product.price,
      quantity: product.quantity,
      category: product.category,
    });
  }, [product, form]);

  function handleImageChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  }

  async function handleSubmit(data: z.infer<typeof CreateProductSchema>) {
    try {
      let imageStorageId: string | undefined;

      if (selectedImage) {
        const uploadUrl = await generateUploadUrl();
        const response = await fetch(uploadUrl, {
          method: "POST",
          headers: { "Content-Type": selectedImage.type },
          body: selectedImage,
        });
        const { storageId } = await response.json();
        imageStorageId = storageId;
      }

      await updateProduct({
        productId: product._id,
        name: data.name,
        description: data.description,
        price: data.price,
        quantity: data.quantity,
        category: data.category,
        imageStorageId: imageStorageId as any,
      });

      onOpenChange(false);
      toast.success("Producto actualizado");
    } catch (error) {
      toast.error(String(error));
    }
  }

  function handleOpenChange(newOpen: boolean) {
    onOpenChange(newOpen);
    if (!newOpen) {
      form.reset();
      setSelectedImage(null);
      setImagePreview(null);
    }
  }

  return (
    <Dialog onOpenChange={handleOpenChange} open={open}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Editar producto</DialogTitle>
          <DialogDescription>
            Actualiza la información del producto
          </DialogDescription>
        </DialogHeader>

        <form className="space-y-4" onSubmit={form.handleSubmit(handleSubmit)}>
          <Field>
            <FieldLabel>Nombre del producto</FieldLabel>
            <FieldContent>
              <Controller
                control={form.control}
                name="name"
                render={({ field }) => <Input {...field} />}
              />
              <FieldError
                errors={
                  form.formState.errors.name
                    ? [form.formState.errors.name]
                    : undefined
                }
              />
            </FieldContent>
          </Field>

          <Field>
            <FieldLabel>Descripción</FieldLabel>
            <FieldContent>
              <Controller
                control={form.control}
                name="description"
                render={({ field }) => <Input {...field} />}
              />
              <FieldError
                errors={
                  form.formState.errors.description
                    ? [form.formState.errors.description]
                    : undefined
                }
              />
            </FieldContent>
          </Field>

          <div className="grid grid-cols-3 gap-4">
            <Field>
              <FieldLabel>Categoría</FieldLabel>
              <FieldContent>
                <Controller
                  control={form.control}
                  name="category"
                  render={({ field }) => <Input {...field} />}
                />
                <FieldError
                  errors={
                    form.formState.errors.category
                      ? [form.formState.errors.category]
                      : undefined
                  }
                />
              </FieldContent>
            </Field>

            <Field>
              <FieldLabel>Precio</FieldLabel>
              <FieldContent>
                <Controller
                  control={form.control}
                  name="price"
                  render={({ field }) => (
                    <Input
                      step="0.01"
                      type="number"
                      {...field}
                      onChange={(e) =>
                        field.onChange(Number.parseFloat(e.target.value))
                      }
                      value={field.value || ""}
                    />
                  )}
                />
                <FieldError
                  errors={
                    form.formState.errors.price
                      ? [form.formState.errors.price]
                      : undefined
                  }
                />
              </FieldContent>
            </Field>

            <Field>
              <FieldLabel>Cantidad</FieldLabel>
              <FieldContent>
                <Controller
                  control={form.control}
                  name="quantity"
                  render={({ field }) => (
                    <Input
                      type="number"
                      {...field}
                      onChange={(e) =>
                        field.onChange(Number.parseInt(e.target.value))
                      }
                      value={field.value || ""}
                    />
                  )}
                />
                <FieldError
                  errors={
                    form.formState.errors.quantity
                      ? [form.formState.errors.quantity]
                      : undefined
                  }
                />
              </FieldContent>
            </Field>
          </div>

          <Field>
            <FieldLabel>Imagen del producto</FieldLabel>
            <FieldContent>
              <Input
                accept="image/*"
                disabled={form.formState.isSubmitting}
                onChange={handleImageChange}
                type="file"
              />
              {imagePreview && (
                <div className="mt-2">
                  <img
                    alt="Preview"
                    className="h-32 w-32 object-cover rounded"
                    src={imagePreview}
                  />
                </div>
              )}
            </FieldContent>
          </Field>

          <DialogFooter>
            <Button
              disabled={form.formState.isSubmitting}
              onClick={() => handleOpenChange(false)}
              variant="outline"
            >
              Cancelar
            </Button>
            <Button disabled={form.formState.isSubmitting} type="submit">
              Guardar cambios
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
