import { Password } from "@convex-dev/auth/providers/Password";
import { ConvexError } from "convex/values";
import { z } from "zod";
import type { DataModel } from "./_generated/dataModel";

const ParamsSchema = z.object({
  name: z
    .string()
    .min(3, "El nombre debe tener al menos 3 caracteres")
    .max(20, "El nombre de usuario es demasiado largo")
    .optional(),
  email: z
    .email("El correo electrónico no es válido")
    .lowercase("El correo electrónico debe estar en minúsculas")
    .nonempty("Un correo electrónico es requerido"),
});

const upperCaseRegex = /[A-Z]/;
const lowerCaseRegex = /[a-z]/;
const numberRegex = /[0-9]/;
const specialCharRegex = /[!@#$%^&*]/;

const PasswordSchema = z.object({
  password: z
    .string()
    .min(8, { message: "La contraseña debe tener mínimo 8 caracteres" })
    .max(20, { message: "La contraseña es demasiado larga" })
    .refine((password) => upperCaseRegex.test(password), {
      message: "Debe tener al menos una letra mayúscula",
    })
    .refine((password) => lowerCaseRegex.test(password), {
      message: "Debe tener al menos una letra minúscula",
    })
    .refine((password) => numberRegex.test(password), {
      message: "Debe tener al menos un número",
    })
    .refine((password) => specialCharRegex.test(password), {
      message: "Debe tener al menos un carácter especial",
    }),
});

export default Password<DataModel>({
  profile(params, ctx) {
    const { error, data } = ParamsSchema.safeParse(params);

    if (error) {
      throw new ConvexError(z.treeifyError(error));
    }

    return {
      email: params.email as string,
      name: params.name as string,
      role: "",
    };
  },

  validatePasswordRequirements: (password: string) => {
    const { error, data } = PasswordSchema.safeParse({ password });
    if (error) {
      throw new ConvexError("Invalid password.");
    }
  },
});
