import z from "zod";

export const OrderItemSchema = z.object({
  productId: z.string(),
  quantity: z
    .number()
    .int("La cantidad debe ser un número entero")
    .min(1, "La cantidad debe ser al menos 1")
    .max(999999, "La cantidad es demasiado alta"),
  price: z.number().min(0, "El precio no puede ser negativo"),
});

export const CreateOrderSchema = z.object({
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
  items: z
    .array(OrderItemSchema)
    .min(1, "Debes agregar al menos un producto a la orden"),
});

export type CreateOrderInput = z.infer<typeof CreateOrderSchema>;
export type OrderItem = z.infer<typeof OrderItemSchema>;
