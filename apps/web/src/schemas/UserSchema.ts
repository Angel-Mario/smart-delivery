import z from 'zod';

const upperCaseRegex = /[A-Z]/;
const lowerCaseRegex = /[a-z]/;
const numberRegex = /[0-9]/;
const specialCharRegex = /[!@#$%^&*]/;

export const UserSchema = z
  .object({
    name: z
      .string()
      .min(3, 'El nombre debe tener al menos 3 caracteres')
      .max(20, 'El nombre de usuario es demasiado largo')
      .nonempty('Un nombre es requerido'),
    email: z
      .email('El correo electrónico no es válido')
      .lowercase('El correo electrónico debe estar en minúsculas')
      .nonempty('Un correo electrónico es requerido'),
    password: z
      .string()
      .min(8, { message: 'La contraseña debe tener mínimo 8 caracteres' })
      .max(20, { message: 'La contraseña es demasiado larga' })
      .refine((password) => upperCaseRegex.test(password), {
        message: 'Debe tener al menos una letra mayúscula',
      })
      .refine((password) => lowerCaseRegex.test(password), {
        message: 'Debe tener al menos una letra minúscula',
      })
      .refine((password) => numberRegex.test(password), {
        message: 'Debe tener al menos un número',
      })
      .refine((password) => specialCharRegex.test(password), {
        message: 'Debe tener al menos un carácter especial',
      }),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Las contraseñas no coinciden',
    path: ['confirmPassword'],
  });
