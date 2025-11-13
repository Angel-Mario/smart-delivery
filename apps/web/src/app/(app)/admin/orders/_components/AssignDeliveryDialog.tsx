"use client";

import { api } from "@my-better-t-app/backend/convex/_generated/api";
import type { Id } from "@my-better-t-app/backend/convex/_generated/dataModel";
import { useMutation, useQuery } from "convex/react";
import * as React from "react";
import { toast } from "sonner";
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
import { FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function AssignDeliveryDialog({
  orderId,
  children,
}: {
  orderId: Id<"orders"> | string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = React.useState(false);
  const users = useQuery(api.users.getUsers) || [];
  const deliveryUsers = users.filter((u: any) => u.role === "delivery");
  const assignDelivery = useMutation(api.orders.assignDelivery);
  const [selected, setSelected] = React.useState<string | undefined>(undefined);

  React.useEffect(() => {
    if (!open) setSelected(undefined);
  }, [open]);

  async function handleAssign() {
    if (!selected) {
      toast.error("Selecciona un repartidor");
      return;
    }
    try {
      await assignDelivery({
        orderId: orderId as any,
        deliveryPersonId: selected as any,
      });
      toast.success("Orden asignada");
      setOpen(false);
    } catch (err) {
      toast.error(String(err));
    }
  }

  return (
    <Dialog onOpenChange={(o) => setOpen(o)} open={open}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Asignar repartidor</DialogTitle>
          <DialogDescription>
            Elige un repartidor para esta orden
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <FieldLabel>Repartidor</FieldLabel>
            <Select onValueChange={(v) => setSelected(v)} value={selected}>
              <SelectTrigger>
                <SelectValue
                  placeholder={
                    deliveryUsers.length
                      ? "Selecciona un repartidor"
                      : "No hay repartidores"
                  }
                />
              </SelectTrigger>
              <SelectContent>
                {deliveryUsers.map((d: any) => (
                  <SelectItem key={d._id} value={d._id}>
                    {d.name || d.email}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {deliveryUsers.length === 0 && (
              <p className="text-sm text-muted-foreground mt-2">
                No hay repartidores disponibles
              </p>
            )}
          </div>

          <DialogFooter>
            <Button onClick={() => setOpen(false)} variant="outline">
              Cancelar
            </Button>
            <Button disabled={!selected} onClick={handleAssign}>
              Asignar
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}
