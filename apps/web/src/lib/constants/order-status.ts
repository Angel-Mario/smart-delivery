import type { VariantProps } from "class-variance-authority";
import { cva } from "class-variance-authority";

export const ORDER_STATUS = {
  pending: "pending",
  confirmed: "confirmed",
  ready: "ready",
  in_transit: "in_transit",
  delivered: "delivered",
  cancelled: "cancelled",
} as const;

export type OrderStatus = (typeof ORDER_STATUS)[keyof typeof ORDER_STATUS];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Pendiente",
  confirmed: "Confirmada",
  ready: "Lista",
  in_transit: "En tránsito",
  delivered: "Entregada",
  cancelled: "Cancelada",
};

const statusVariants = cva("inline-flex items-center rounded-md px-2 py-1", {
  variants: {
    status: {
      pending: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
      confirmed: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
      ready: "bg-purple-500/10 text-purple-700 dark:text-purple-400",
      in_transit: "bg-orange-500/10 text-orange-700 dark:text-orange-400",
      delivered: "bg-green-500/10 text-green-700 dark:text-green-400",
      cancelled: "bg-red-500/10 text-red-700 dark:text-red-400",
    },
  },
  defaultVariants: {
    status: "pending",
  },
});

export type StatusVariants = VariantProps<typeof statusVariants>;

export function getStatusClassName(status: OrderStatus): string {
  return statusVariants({ status });
}
