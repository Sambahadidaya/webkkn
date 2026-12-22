'use server';

import { createSupabaseServerClient } from '@/db/supabaseServer';
import { generateQrDataUrl } from '@/services/qrService';

/**
 * Mengambil seluruh data publik MASAGI dengan privasi ketat:
 * - Monitoring rumah HANYA membaca dari view masked `v_masagi_households_public`
 *   (nol nama lengkap, NIK, jumlah KK/jiwa, atau nama petugas).
 */
export async function getMasagiPublicOverview() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      rwList: [],
      monthlyMetrics: [],
      sarpras: [],
      mitraJelantah: [],
      gallery: [],
      featuredMap: null,
      kpis: {
        totalRw: 0,
        sortingHouseholds: 0,
        sortingPercentage: 0,
        totalOrganicKg: 0,
        totalJelantahLiter: 0,
      },
    };
  }

  const [rwRes, metricsRes, sarprasRes, mitraRes, galleryRes, publicHouseholdsRes] = await Promise.all([
    supabase.from('masagi_rw').select('id, rw_code, rw_name, is_piloting, total_rt, total_households').order('rw_code', { ascending: true }),
    supabase
      .from('masagi_monthly_metrics')
      .select('id, rw_id, period_month, sorting_households, total_households, organic_kg, inorganic_kg, residue_kg, jelantah_liter')
      .is('deleted_at', null)
      .order('period_month', { ascending: true })
      .limit(120),
    supabase
      .from('masagi_sarpras')
      .select('id, rw_id, item_name, category, quantity, condition_status, location_note')
      .eq('is_active', true)
      .order('rw_id', { ascending: true }),
    supabase
      .from('masagi_mitra_jelantah')
      .select('id, name, rw_id, address, contact_phone, map_url, operating_hours')
      .eq('is_active', true)
      .order('name', { ascending: true }),
    supabase
      .from('masagi_gallery')
      .select('id, title, caption, category, image_url, rw_id, is_featured_map')
      .eq('is_active', true)
      .order('sort_order', { ascending: true }),
    supabase
      .from('v_masagi_households_public')
      .select('id, sorting_status'),
  ]);

  const rwList = rwRes.data || [];
  const monthlyMetrics = metricsRes.data || [];
  const sarpras = sarprasRes.data || [];
  const gallery = galleryRes.data || [];
  const householdsSummary = publicHouseholdsRes.data || [];

  // Auto-generate QR Code dari map_url di server via `qrcode`
  const mitraJelantah = await Promise.all(
    (mitraRes.data || []).map(async (m) => ({
      ...m,
      qrDataUrl: m.map_url ? await generateQrDataUrl(m.map_url, { width: 180 }) : '',
    }))
  );

  const totalHouseholds = householdsSummary.length;
  const sortingHouseholds = householdsSummary.filter(
    (h) => h.sorting_status === 'memilah' || h.sorting_status === 'konsisten'
  ).length;
  const sortingPercentage =
    totalHouseholds > 0 ? Number(((sortingHouseholds / totalHouseholds) * 100).toFixed(1)) : 0;

  const totalOrganicKg = monthlyMetrics.reduce((acc, m) => acc + Number(m.organic_kg || 0), 0);
  const totalJelantahLiter = monthlyMetrics.reduce((acc, m) => acc + Number(m.jelantah_liter || 0), 0);

  const featuredMap =
    gallery.find((g) => g.is_featured_map) || gallery.find((g) => g.category === 'peta') || null;

  return {
    rwList,
    monthlyMetrics,
    sarpras,
    mitraJelantah,
    gallery: gallery.filter((g) => !g.is_featured_map),
    featuredMap,
    kpis: {
      totalRw: rwList.length,
      sortingHouseholds,
      sortingPercentage,
      totalOrganicKg,
      totalJelantahLiter,
    },
  };
}

/**
 * Query server-side berpaginasi untuk tabel monitoring rumah publik (ALL RW, masked).
 */
export async function getPublicHouseholdsMasked({
  rwId = '',
  rtCode = '',
  status = '',
  search = '',
  page = 1,
  pageSize = 10,
} = {}) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { items: [], total: 0, page: 1, pageSize };
  }

  const safePage = Math.max(1, Number(page) || 1);
  const from = (safePage - 1) * pageSize;
  const to = from + pageSize - 1;

  // WAJIB: hanya baca dari view masked `v_masagi_households_public`
  let query = supabase
    .from('v_masagi_households_public')
    .select('id, rw_id, rw_code, rw_name, rt_code, house_code, sorting_status, last_monitored_at', {
      count: 'exact',
    })
    .order('rw_code', { ascending: true })
    .order('rt_code', { ascending: true })
    .range(from, to);

  if (rwId) query = query.eq('rw_id', rwId);
  if (rtCode) query = query.eq('rt_code', rtCode);
  if (status) query = query.eq('sorting_status', status);
  if (search) {
    const term = String(search).replace(/[%_,]/g, '').trim();
    if (term) query = query.ilike('house_code', `%${term}%`);
  }

  const { data, count } = await query;
  return {
    items: data || [],
    total: count || 0,
    page: safePage,
    pageSize,
  };
}
