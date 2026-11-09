import { z } from 'zod';

/** Password rules shown live in the register form (artboard 3d). The server applies its own validators too. */
export const passwordRules = {
  length: (value: string) => value.length >= 8,
  mix: (value: string) => /[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/.test(value) && /\d/.test(value),
  notEmail: (value: string, email: string) =>
    !email || value.trim().toLowerCase() !== email.trim().toLowerCase(),
};

export const emailSchema = z.string().trim().min(1, 'emailRequired').pipe(z.email('emailInvalid'));

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'passwordRequired'),
});

export const registerSchema = z
  .object({
    display_name: z.string().trim().min(1, 'nameRequired').max(80),
    email: emailSchema,
    password: z.string(),
    terms: z.literal(true, { error: 'termsRequired' }),
    sensitive_data_consent: z.literal(true, { error: 'sensitiveRequired' }),
  })
  .refine(
    (data) =>
      passwordRules.length(data.password) &&
      passwordRules.mix(data.password) &&
      passwordRules.notEmail(data.password, data.email),
    {
      path: ['password'],
      message: 'passwordWeak',
    },
  );

export const recoverSchema = z.object({ email: emailSchema });

export const resetSchema = z
  .object({ password: z.string(), repeat: z.string() })
  .refine((data) => passwordRules.length(data.password) && passwordRules.mix(data.password), {
    path: ['password'],
    message: 'passwordWeak',
  })
  .refine((data) => data.password === data.repeat, {
    path: ['repeat'],
    message: 'passwordMismatch',
  });

export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;
export type RecoverValues = z.infer<typeof recoverSchema>;
export type ResetValues = z.infer<typeof resetSchema>;
