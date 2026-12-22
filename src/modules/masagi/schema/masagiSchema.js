import { z } from 'zod';

export const monthlyMetricSchema = z.object({
  rwId: z.string().trim().min(1, 'RW wajib dipilih'),
  periodMonth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Format periode harus YYYY-MM-DD'),
  sortingHouseholds: z.coerce.number().int().min(0),
  totalHouseholds: z.coerce.number().int().min(0),
  organicKg: z.coerce.number().min(0),
  inorganicKg: z.coerce.number().min(0),
  residueKg: z.coerce.number().min(0),
  jelantahLiter: z.coerce.number().min(0).default(0),
  notes: z.string().trim().max(300).optional().default(''),
});

export const householdSchema = z.object({
  id: z.string().optional(),
  rwId: z.string().trim().min(1, 'RW wajib dipilih'),
  rtCode: z.string().trim().min(1, 'RT wajib diisi').max(12),
  houseCode: z.string().trim().min(1, 'Kode rumah wajib diisi').max(40),
  headName: z.string().trim().max(140).optional().default(''),
  kkCount: z.coerce.number().int().min(0).default(1),
  memberCount: z.coerce.number().int().min(0).default(1),
  officerName: z.string().trim().max(120).optional().default(''),
  sortingStatus: z.enum(['memilah', 'belum_memilah', 'konsisten']).default('belum_memilah'),
  notes: z.string().trim().max(300).optional().default(''),
});

export const sarprasSchema = z.object({
  rwId: z.string().trim().min(1, 'RW wajib dipilih'),
  itemName: z.string().trim().min(2, 'Nama sarana minimal 2 karakter').max(120),
  category: z.string().trim().max(60).default('umum'),
  quantity: z.coerce.number().int().min(0).default(1),
  conditionStatus: z.enum(['layak', 'perlu_perbaikan', 'rusak']).default('layak'),
  locationNote: z.string().trim().max(200).optional().default(''),
});

export const mitraJelantahSchema = z.object({
  name: z.string().trim().min(2, 'Nama mitra minimal 2 karakter').max(140),
  rwId: z.string().trim().optional().default(''),
  address: z.string().trim().max(240).optional().default(''),
  contactPhone: z.string().trim().max(40).optional().default(''),
  mapUrl: z.string().trim().url('URL peta lokasi harus valid (https://...)'),
  operatingHours: z.string().trim().max(120).optional().default(''),
});

export const galleryItemSchema = z.object({
  title: z.string().trim().min(2, 'Judul minimal 2 karakter').max(140),
  caption: z.string().trim().max(300).optional().default(''),
  category: z.enum(['kegiatan', 'peta', 'sarpras', 'edukasi']).default('kegiatan'),
  rwId: z.string().trim().optional().default(''),
  isFeaturedMap: z.boolean().default(false),
});
