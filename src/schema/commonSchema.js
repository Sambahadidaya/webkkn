import { z } from 'zod';

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(12),
  search: z.string().trim().max(120).optional().default(''),
});

export const idParamSchema = z.object({
  id: z.string().trim().min(1, 'ID wajib diisi').max(120),
});

export const moduleIdSchema = z.enum(['core', 'beranda', 'berita', 'masagi', 'setting', 'profile']);
