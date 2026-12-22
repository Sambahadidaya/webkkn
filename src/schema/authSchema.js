import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().email('Format email tidak valid').max(160),
  password: z.string().min(8, 'Kata sandi minimal 8 karakter').max(128),
  portalSlug: z.string().trim().min(1, 'Portal tidak valid'),
});

export const mfaVerifySchema = z.object({
  factorId: z.string().trim().min(1, 'Factor ID tidak valid'),
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'Kode OTP harus terdiri dari 6 digit angka'),
});
