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
  const form = useForm<z.infer<typeof CreateOrderSchema>>({
    resolver: zodResolver(CreateOrderSchema),
    defaultValues: {
      orderNumber: "",
      customerName: "",
      customerEmail: "",
      customerPhone: "",
      deliveryAddress: "",
      status: "pending",
      totalAmount: 0,
    },
  });

  async function handleSubmit(data: z.infer<typeof CreateOrderSchema>) {
    try {
      await createOrder({
        customerName: data.customerName,
        customerEmail: data.customerEmail,
        customerPhone: data.customerPhone,
        deliveryAddress: data.deliveryAddress,
        totalAmount: data.totalAmount,
        items: [],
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
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Crear nueva orden</DialogTitle>
          <DialogDescription>
            Añade una nueva orden al sistema
          </DialogDescription>
        </DialogHeader>

        <form className="space-y-4" onSubmit={form.handleSubmit(handleSubmit)}>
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

          <Field>
            <FieldLabel>Monto Total</FieldLabel>
            <FieldContent>
              <Controller
                control={form.control}
                name="totalAmount"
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
                  form.formState.errors.totalAmount
                    ? [form.formState.errors.totalAmount]
                    : undefined
                }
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
