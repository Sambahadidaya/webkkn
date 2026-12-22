import { z } from 'zod';
import { ALL_ADMIN_ROLES } from '@/config/roles';

const navItemSchema = z.object({
  label: z.string().min(1),
  href: z.string().startsWith('/'),
  icon: z.string().min(1),
});

/**
 * Kontrak validasi Zod untuk setiap `src/modules/<modul>/manifest.js`.
 */
export const moduleManifestSchema = z.object({
  id: z.enum(['beranda', 'berita', 'masagi', 'setting']),
  name: z.string().min(1),
  description: z.string().min(1),
  enabled: z.boolean().default(true),
  order: z.number().int().min(1).max(100),
  surfaces: z.object({
    public: z.boolean(),
    admin: z.boolean(),
  }),
  requiredRoles: z.array(z.enum(ALL_ADMIN_ROLES)).min(1),
  publicNav: navItemSchema.nullable().optional().default(null),
  adminNav: z.array(navItemSchema).default([]),
  homeWidgets: z.array(z.string().min(1)).default([]),
});

/**
 * Memvalidasi objek manifest modul agar sesuai kontrak.
 * @param {object} manifest
 */
export function validateManifest(manifest) {
  return moduleManifestSchema.parse(manifest);
}
