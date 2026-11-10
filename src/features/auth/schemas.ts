// zod/mini keeps the auth routes light (the sign-in screen is the first load for most visits).
import { z } from 'zod/mini';

/** Password rules shown live in the register form (artboard 3d). The server applies its own validators too. */
export const passwordRules = {
  length: (value: string) => value.length >= 8,
  mix: (value: string) => /[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/.test(value) && /\d/.test(value),
  notEmail: (value: string, email: string) =>
    !email || value.trim().toLowerCase() !== email.trim().toLowerCase(),
};

export const emailSchema = z.pipe(
  z.string().check(z.trim(), z.minLength(1, 'emailRequired')),
  z.email('emailInvalid'),
);

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().check(z.minLength(1, 'passwordRequired')),
});

export const registerSchema = z
  .object({
    display_name: z.string().check(z.trim(), z.minLength(1, 'nameRequired'), z.maxLength(80)),
    email: emailSchema,
    password: z.string(),
    terms: z.literal(true, { error: 'termsRequired' }),
    sensitive_data_consent: z.literal(true, { error: 'sensitiveRequired' }),
  })
  .check(
    z.refine(
      (data) =>
        passwordRules.length(data.password) &&
        passwordRules.mix(data.password) &&
        passwordRules.notEmail(data.password, data.email),
      { path: ['password'], message: 'passwordWeak' },
    ),
  );

export const recoverSchema = z.object({ email: emailSchema });

export const resetSchema = z.object({ password: z.string(), repeat: z.string() }).check(
  z.refine((data) => passwordRules.length(data.password) && passwordRules.mix(data.password), {
    path: ['password'],
    message: 'passwordWeak',
  }),
  z.refine((data) => data.password === data.repeat, {
    path: ['repeat'],
    message: 'passwordMismatch',
  }),
);

export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;
export type RecoverValues = z.infer<typeof recoverSchema>;
export type ResetValues = z.infer<typeof resetSchema>;
