import z from 'zod';

export const LoginSchema = z.object({
  email: z
    .email('El correo electrónico no es válido')
    .lowercase('Los correos solo tienen letras en minúsculas')
    .nonempty('Un correo electrónico es requerido'),
  password: z
    .string()
    .min(8, { message: 'La contraseña debe tener mínimo 8 caracteres' }),
});
