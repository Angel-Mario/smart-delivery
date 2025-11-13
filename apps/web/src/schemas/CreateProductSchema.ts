import z from "zod";

export const CreateProductSchema = z.object({
  name: z
    .string()
    .min(3, "El nombre debe tener al menos 3 caracteres")
    .max(50, "El nombre del producto es demasiado largo")
    .nonempty("Un nombre es requerido"),
  description: z.string().max(200, "La descripción es demasiado larga"),
  sku: z
    .string()
    .min(1, "El SKU es requerido")
    .max(20, "El SKU es demasiado largo")
    .nonempty("Un SKU es requerido"),
  category: z
    .string()
    .min(2, "La categoría debe tener al menos 2 caracteres")
    .max(30, "La categoría es demasiado larga")
    .nonempty("Una categoría es requerida"),
  price: z
    .number()
    .min(0, "El precio no puede ser negativo")
    .max(999999, "El precio es demasiado alto"),
  quantity: z
    .number()
    .int("La cantidad debe ser un número entero")
    .min(0, "La cantidad no puede ser negativa")
    .max(999999, "La cantidad es demasiado alta"),
});
