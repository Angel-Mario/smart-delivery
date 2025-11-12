import z from "zod";

export const CreateUserSchema = z.object({
  name: z
    .string()
    .min(3, "El nombre debe tener al menos 3 caracteres")
    .max(20, "El nombre de usuario es demasiado largo")
    .nonempty("Un nombre es requerido"),
  email: z
    .email("El correo electrónico no es válido")
    .nonempty("Un correo electrónico es requerido"),
  role: z.enum(["admin", "delivery"]),
});
