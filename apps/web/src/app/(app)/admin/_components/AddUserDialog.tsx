"use client";

import { zodResolver } from "@hookform/resolvers/zod";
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
import { CreateUserSchema } from "@/schemas";

export type AddUserInput = z.infer<typeof CreateUserSchema>;

export default function AddUserDialog({
  onSubmit,
}: {
  onSubmit: (input: AddUserInput) => Promise<any>;
}) {
  const [open, setOpen] = React.useState(false);
  const form = useForm<z.infer<typeof CreateUserSchema>>({
    resolver: zodResolver(CreateUserSchema),
    defaultValues: {
      name: "",
      email: "",
      role: "delivery",
    },
  });

  async function handleSubmit(data: z.infer<typeof CreateUserSchema>) {
    try {
      const res = await onSubmit(data);
      setOpen(false);
      form.reset({ name: "", email: "", role: "delivery" });
      if (res && (res as any).password) {
        toast.success("Usuario creado");
        // eslint-disable-next-line no-alert
        alert(`Usuario creado. Contraseña: ${(res as any).password}`);
      } else {
        toast.success("Usuario creado");
      }
    } catch (e) {
      toast.error(String(e));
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
        <Button variant="default">Añadir usuario</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Añadir usuario</DialogTitle>
          <DialogDescription>
            Introduce los datos del nuevo usuario
          </DialogDescription>
        </DialogHeader>

        <form className="space-y-4" onSubmit={form.handleSubmit(handleSubmit)}>
          <Field>
            <FieldLabel>Nombre</FieldLabel>
            <FieldContent>
              <Controller
                control={form.control}
                name="name"
                render={({ field }) => (
                  <Input placeholder="Nombre del usuario" {...field} />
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
            <FieldLabel>Email</FieldLabel>
            <FieldContent>
              <Controller
                control={form.control}
                name="email"
                render={({ field }) => (
                  <Input placeholder="correo@ejemplo.com" {...field} />
                )}
              />
              <FieldError
                errors={
                  form.formState.errors.email
                    ? [form.formState.errors.email]
                    : undefined
                }
              />
            </FieldContent>
          </Field>

          <Field>
            <FieldLabel>Rol</FieldLabel>
            <FieldContent>
              <Controller
                control={form.control}
                name="role"
                render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona un rol" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="admin">Admin</SelectItem>
                      <SelectItem value="delivery">Repartidor</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
              <FieldError
                errors={
                  form.formState.errors.role
                    ? [form.formState.errors.role]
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
              Crear
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
