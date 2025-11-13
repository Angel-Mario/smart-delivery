"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { api } from "@my-better-t-app/backend/convex/_generated/api";
import { useMutation } from "convex/react";
import * as React from "react";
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
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Field,
  FieldContent,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { CreateProductSchema } from "@/schemas";

export type AddProductInput = z.infer<typeof CreateProductSchema>;

export function CreateProductDialog({}) {
  const [open, setOpen] = React.useState(false);
  const [selectedImage, setSelectedImage] = React.useState<File | null>(null);
  const [imagePreview, setImagePreview] = React.useState<string | null>(null);
  const generateUploadUrl = useMutation(api.products.generateUploadUrl);
  const createProduct = useMutation(api.products.createProduct);
  const form = useForm<z.infer<typeof CreateProductSchema>>({
    resolver: zodResolver(CreateProductSchema),
    defaultValues: {
      name: "",
      description: "",
      sku: "",
      price: 0,
      quantity: 0,
      category: "",
    },
  });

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

      await createProduct({
        name: data.name,
        description: data.description,
        sku: data.sku,
        price: data.price,
        quantity: data.quantity,
        category: data.category,
        imageStorageId: imageStorageId as any,
      });

      toast.success("Producto creado");
      handleOpenChange(false);
    } catch (error) {
      toast.error(String(error));
    }
  }

  function handleOpenChange(newOpen: boolean) {
    setOpen(newOpen);
    if (!newOpen) {
      form.reset();
      setSelectedImage(null);
      setImagePreview(null);
    }
  }

  return (
    <Dialog onOpenChange={handleOpenChange} open={open}>
      <DialogTrigger asChild>
        <Button variant="default">Añadir producto</Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Crear nuevo producto</DialogTitle>
          <DialogDescription>
            Añade un nuevo producto al inventario
          </DialogDescription>
        </DialogHeader>

        <form className="space-y-4" onSubmit={form.handleSubmit(handleSubmit)}>
          <div className="grid grid-cols-2 gap-4">
            <Field>
              <FieldLabel>Nombre del producto</FieldLabel>
              <FieldContent>
                <Controller
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <Input placeholder="Ej: Laptop" {...field} />
                  )}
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
              <FieldLabel>SKU</FieldLabel>
              <FieldContent>
                <Controller
                  control={form.control}
                  name="sku"
                  render={({ field }) => (
                    <Input placeholder="Ej: SKU-001" {...field} />
                  )}
                />
                <FieldError
                  errors={
                    form.formState.errors.sku
                      ? [form.formState.errors.sku]
                      : undefined
                  }
                />
              </FieldContent>
            </Field>
          </div>

          <Field>
            <FieldLabel>Descripción</FieldLabel>
            <FieldContent>
              <Controller
                control={form.control}
                name="description"
                render={({ field }) => (
                  <Input placeholder="Descripción del producto" {...field} />
                )}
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
                  render={({ field }) => (
                    <Input placeholder="Ej: Electrónica" {...field} />
                  )}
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
                      placeholder="0.00"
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
                      placeholder="0"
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
              Añadir
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
