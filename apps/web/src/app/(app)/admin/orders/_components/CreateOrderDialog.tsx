"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { api } from "@my-better-t-app/backend/convex/_generated/api";
import { useMutation, useQuery } from "convex/react";
import { Trash2 } from "lucide-react";
import * as React from "react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CreateOrderSchema } from "@/schemas";

export type CreateOrderInput = z.infer<typeof CreateOrderSchema>;

export function CreateOrderDialog() {
  const [open, setOpen] = React.useState(false);
  const createOrder = useMutation(api.orders.createOrder);
  const products = useQuery(api.products.getProducts) || [];

  const form = useForm<z.infer<typeof CreateOrderSchema>>({
    resolver: zodResolver(CreateOrderSchema),
    defaultValues: {
      customerName: "",
      customerEmail: "",
      customerPhone: "",
      deliveryAddress: "",
      status: "pending",
      totalAmount: 0,
      items: [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "items",
  });

  function handleAddProduct() {
    append({ productId: "", quantity: 1, price: 0 });
  }

  function handleProductChange(index: number, productId: string) {
    const product = products.find((p: any) => p._id === productId);
    if (product) {
      form.setValue(`items.${index}.productId`, productId);
      form.setValue(`items.${index}.price`, product.price);

      // Calcular nuevo total
      const items = form.getValues("items");
      const total = items.reduce(
        (sum, item) => sum + (item.price * item.quantity || 0),
        0
      );
      form.setValue("totalAmount", total);
    }
  }

  function handleQuantityChange(index: number, quantity: number) {
    const productId = form.getValues(`items.${index}.productId`);
    const product = products.find((p: any) => p._id === productId);

    if (product && quantity > product.quantity) {
      toast.error(
        `Stock insuficiente. Disponible: ${product.quantity}, solicitado: ${quantity}`
      );
      form.setValue(`items.${index}.quantity`, product.quantity);
    } else {
      form.setValue(`items.${index}.quantity`, quantity);
    }

    // Recalcular total
    const items = form.getValues("items");
    const total = items.reduce(
      (sum, item) => sum + (item.price * item.quantity || 0),
      0
    );
    form.setValue("totalAmount", total);
  }

  function handleRemoveItem(index: number) {
    remove(index);
    // Recalcular total
    const items = form.getValues("items");
    const total = items.reduce(
      (sum, item) => sum + (item.price * item.quantity || 0),
      0
    );
    form.setValue("totalAmount", total);
  }

  async function handleSubmit(data: z.infer<typeof CreateOrderSchema>) {
    console.log("handleSumbit");
    try {
      await createOrder({
        customerName: data.customerName,
        customerEmail: data.customerEmail,
        customerPhone: data.customerPhone,
        deliveryAddress: data.deliveryAddress,
        totalAmount: data.totalAmount,
        items: data.items as any,
      });

      toast.success("Orden creada");
      handleOpenChange(false);
    } catch (error) {
      toast.error(String(error));
    }
  }

  function handleOpenChange(newOpen: boolean) {
    setOpen(newOpen);
    if (!newOpen) {
      form.reset();
    }
  }

  return (
    <Dialog onOpenChange={handleOpenChange} open={open}>
      <DialogTrigger asChild>
        <Button variant="default">Crear Orden</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-full md::max-w-[700px] lg:max-w-[800px] max-w-full max-h-full w-6xl">
        <DialogHeader>
          <DialogTitle>Crear nueva orden</DialogTitle>
          <DialogDescription>
            Añade una nueva orden al sistema
          </DialogDescription>
        </DialogHeader>

        <form
          className="space-y-4"
          onSubmit={form.handleSubmit(handleSubmit, (e) => {
            console.log("AAAAAAAAAAAAAAAAAAAa", e);
          })}
        >
          <div className="grid grid-cols-2 gap-4">
            <Field>
              <FieldLabel>Nombre del Cliente</FieldLabel>
              <FieldContent>
                <Controller
                  control={form.control}
                  name="customerName"
                  render={({ field }) => (
                    <Input placeholder="Ej: Juan Pérez" {...field} />
                  )}
                />
                <FieldError
                  errors={
                    form.formState.errors.customerName
                      ? [form.formState.errors.customerName]
                      : undefined
                  }
                />
              </FieldContent>
            </Field>

            <Field>
              <FieldLabel>Email</FieldLabel>
              <FieldContent>
                <Controller
                  control={form.control}
                  name="customerEmail"
                  render={({ field }) => (
                    <Input placeholder="Ej: juan@example.com" {...field} />
                  )}
                />
                <FieldError
                  errors={
                    form.formState.errors.customerEmail
                      ? [form.formState.errors.customerEmail]
                      : undefined
                  }
                />
              </FieldContent>
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field>
              <FieldLabel>Teléfono</FieldLabel>
              <FieldContent>
                <Controller
                  control={form.control}
                  name="customerPhone"
                  render={({ field }) => (
                    <Input placeholder="Ej: +34 612345678" {...field} />
                  )}
                />
                <FieldError
                  errors={
                    form.formState.errors.customerPhone
                      ? [form.formState.errors.customerPhone]
                      : undefined
                  }
                />
              </FieldContent>
            </Field>

            <Field>
              <FieldLabel>Estado</FieldLabel>
              <FieldContent>
                <Controller
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pendiente</SelectItem>
                        <SelectItem value="confirmed">Confirmada</SelectItem>
                        <SelectItem value="ready">Lista</SelectItem>
                        <SelectItem value="in_transit">En tránsito</SelectItem>
                        <SelectItem value="delivered">Entregada</SelectItem>
                        <SelectItem value="cancelled">Cancelada</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
                <FieldError
                  errors={
                    form.formState.errors.status
                      ? [form.formState.errors.status]
                      : undefined
                  }
                />
              </FieldContent>
            </Field>
          </div>

          <Field>
            <FieldLabel>Dirección de Entrega</FieldLabel>
            <FieldContent>
              <Controller
                control={form.control}
                name="deliveryAddress"
                render={({ field }) => (
                  <Input
                    placeholder="Ej: Calle Principal 123, Apt 4B"
                    {...field}
                  />
                )}
              />
              <FieldError
                errors={
                  form.formState.errors.deliveryAddress
                    ? [form.formState.errors.deliveryAddress]
                    : undefined
                }
              />
            </FieldContent>
          </Field>

          {/* Productos */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <FieldLabel>Productos</FieldLabel>
              <Button
                onClick={handleAddProduct}
                size="sm"
                type="button"
                variant="outline"
              >
                + Agregar Producto
              </Button>
            </div>

            {fields.length === 0 && (
              <p className="text-sm text-muted-foreground">
                No hay productos agregados. Agrega al menos uno.
              </p>
            )}

            <div className="space-y-2 max-h-40 overflow-y-auto">
              {fields.map((field, index) => (
                <div className="flex gap-2 items-end" key={field.id}>
                  <Field className="flex-1">
                    <FieldLabel className="text-xs">Producto</FieldLabel>
                    <FieldContent>
                      <Controller
                        control={form.control}
                        name={`items.${index}.productId`}
                        render={({ field }) => (
                          <Select
                            onValueChange={(value) =>
                              handleProductChange(index, value)
                            }
                            value={field.value}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Selecciona un producto" />
                            </SelectTrigger>
                            <SelectContent>
                              {products.map((product: any) => (
                                <SelectItem
                                  key={product._id}
                                  value={product._id}
                                >
                                  {product.name} (Stock: {product.quantity})
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                      />
                      <FieldError
                        errors={
                          form.formState.errors.items?.[index]?.productId
                            ? [form.formState.errors.items[index]?.productId!]
                            : undefined
                        }
                      />
                    </FieldContent>
                  </Field>

                  <Field className="w-24">
                    <FieldLabel className="text-xs">Cantidad</FieldLabel>
                    <FieldContent>
                      <Controller
                        control={form.control}
                        name={`items.${index}.quantity`}
                        render={({ field }) => (
                          <Input
                            min="1"
                            type="number"
                            {...field}
                            onChange={(e) =>
                              handleQuantityChange(
                                index,
                                Number.parseInt(e.target.value)
                              )
                            }
                          />
                        )}
                      />
                      <FieldError
                        errors={
                          form.formState.errors.items?.[index]?.quantity
                            ? [form.formState.errors.items[index]?.quantity!]
                            : undefined
                        }
                      />
                    </FieldContent>
                  </Field>

                  <Field className="w-24">
                    <FieldLabel className="text-xs">Precio</FieldLabel>
                    <FieldContent>
                      <Input
                        disabled
                        type="number"
                        value={form.watch(`items.${index}.price`) || ""}
                      />
                    </FieldContent>
                  </Field>

                  <Button
                    className="h-9"
                    onClick={() => handleRemoveItem(index)}
                    size="sm"
                    type="button"
                    variant="ghost"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>

            <FieldError
              errors={
                form.formState.errors.items
                  ? [form.formState.errors.items]
                  : undefined
              }
            />
          </div>

          <Field>
            <FieldLabel>Monto Total</FieldLabel>
            <FieldContent>
              <Input
                disabled
                type="number"
                value={form.watch("totalAmount") || ""}
              />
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
              Crear Orden
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
