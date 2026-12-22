import { z } from 'zod';
import { ALL_ADMIN_ROLES } from '@/config/roles';

export const createAdminUserSchema = z.object({
  fullName: z.string().trim().min(2, 'Nama lengkap minimal 2 karakter').max(120),
  email: z.string().trim().email('Format email tidak valid').max(160),
  password: z.string().min(8, 'Kata sandi awal minimal 8 karakter').max(128),
  role: z.enum(ALL_ADMIN_ROLES),
});

export const updateAdminRoleSchema = z.object({
  userId: z.string().uuid('User ID tidak valid'),
  role: z.enum(ALL_ADMIN_ROLES),
});

export const toggleAdminActiveSchema = z.object({
  userId: z.string().uuid('User ID tidak valid'),
  isActive: z.boolean(),
});

export const auditFilterSchema = z.object({
  moduleId: z.enum(['all', 'core', 'beranda', 'berita', 'masagi', 'setting', 'profile']).default('all'),
  search: z.string().trim().max(120).optional().default(''),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export const updateProfileNameSchema = z.object({
  fullName: z.string().trim().min(2, 'Nama lengkap minimal 2 karakter').max(120),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Kata sandi lama wajib diisi').max(128),
    newPassword: z.string().min(8, 'Kata sandi baru minimal 8 karakter').max(128),
    confirmPassword: z.string().min(8, 'Konfirmasi kata sandi wajib diisi').max(128),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Konfirmasi kata sandi baru tidak cocok.',
    path: ['confirmPassword'],
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: 'Kata sandi baru harus berbeda dari kata sandi lama.',
    path: ['newPassword'],
  });

export const verifyTotpSchema = z.object({
  factorId: z.string().trim().min(1, 'Factor ID wajib diisi'),
  code: z.string().trim().regex(/^\d{6}$/, 'Kode OTP harus 6 digit angka'),
});

export const disableTotpSchema = z.object({
  factorId: z.string().trim().min(1, 'Factor ID wajib diisi'),
});
