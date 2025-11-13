import z from "zod";

export const EditOrderSchema = z.object({
  orderId: z.string(),
  customerName: z
    .string()
    .min(2, "El nombre del cliente debe tener al menos 2 caracteres")
    .max(100, "El nombre del cliente es demasiado largo"),
  customerEmail: z.string().email("Email inválido"),
  customerPhone: z
    .string()
    .min(7, "El teléfono debe tener al menos 7 caracteres")
    .max(20, "El teléfono es demasiado largo"),
  deliveryAddress: z
    .string()
    .min(5, "La dirección debe tener al menos 5 caracteres")
    .max(255, "La dirección es demasiado larga"),
  status: z.enum([
    "pending",
    "confirmed",
    "ready",
    "in_transit",
    "delivered",
    "cancelled",
  ] as const),
  totalAmount: z
    .number()
    .min(0, "El monto no puede ser negativo")
    .max(999999, "El monto es demasiado alto"),
});
