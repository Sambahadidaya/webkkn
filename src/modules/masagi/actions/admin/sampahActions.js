'use server';

import { revalidatePath } from 'next/cache';
import { nanoid } from 'nanoid';
import ExcelJS from 'exceljs';
import { actionWrapper, AppActionError } from '@/core/actionWrapper';
import { getSupabaseAdminClient } from '@/db/supabaseAdmin';
import { refreshDashboardMaterializedView } from '@/db/materializedViews';
import { requireModuleRole } from '@/security/rbac';
import { writeAuditLog } from '@/security/auditLogger';
import { sanitizePlainText } from '@/security/sanitize';
import { monthlyMetricSchema } from '@/modules/masagi/schema/masagiSchema';

export async function listMonthlyMetricsAdminAction() {
  return actionWrapper(async () => {
    await requireModuleRole('masagi');
    const db = getSupabaseAdminClient();
    if (!db) return { rwList: [], metrics: [] };

    const [rwRes, metricsRes] = await Promise.all([
      db.from('masagi_rw').select('id, rw_code, rw_name, is_piloting').order('rw_code', { ascending: true }),
      db
        .from('masagi_monthly_metrics')
        .select('*, masagi_rw(rw_name)')
        .is('deleted_at', null)
        .order('period_month', { ascending: false })
        .limit(100),
    ]);

    return {
      rwList: rwRes.data || [],
      metrics: metricsRes.data || [],
    };
  });
}

export async function saveMonthlyMetricAction(rawInput) {
  return actionWrapper(async () => {
    const ctx = await requireModuleRole('masagi');
    const input = monthlyMetricSchema.parse(rawInput);

    const db = getSupabaseAdminClient();
    if (!db) throw new AppActionError('Konfigurasi database server belum aktif.', 'CONFIG_ERROR');

    const id = `mtr_${nanoid(12)}`;
    const { data, error } = await db
      .from('masagi_monthly_metrics')
      .upsert(
        {
          id,
          rw_id: input.rwId,
          period_month: input.periodMonth,
          sorting_households: input.sortingHouseholds,
          total_households: input.totalHouseholds,
          organic_kg: input.organicKg,
          inorganic_kg: input.inorganicKg,
          residue_kg: input.residueKg,
          jelantah_liter: input.jelantahLiter,
          notes: sanitizePlainText(input.notes),
          created_by: ctx.profile.id,
          deleted_at: null,
        },
        { onConflict: 'rw_id,period_month' }
      )
      .select('*')
      .single();

    if (error) throw new AppActionError('Gagal menyimpan data metrik sampah.', 'DB_ERROR');

    await writeAuditLog({
      moduleId: 'masagi',
      actorId: ctx.profile.id,
      actorEmail: ctx.profile.email,
      actorRole: ctx.profile.role,
      action: 'UPDATE',
      targetTable: 'masagi_monthly_metrics',
      targetId: data.id,
      afterJson: { rw_id: data.rw_id, period_month: data.period_month, organic_kg: data.organic_kg },
    });

    await refreshDashboardMaterializedView('masagi');
    revalidatePath('/');
    revalidatePath('/masagi');
    revalidatePath('/admin/masagi');
    return data;
  });
}

/**
 * Export data metrik sampah bulanan ke workbook Excel (.xlsx) base64 via `exceljs`.
 */
export async function exportSampahExcelAction() {
  return actionWrapper(async () => {
    await requireModuleRole('masagi');
    const db = getSupabaseAdminClient();
    const rows = db
      ? (
          await db
            .from('masagi_monthly_metrics')
            .select('period_month, sorting_households, total_households, organic_kg, inorganic_kg, residue_kg, jelantah_liter, masagi_rw(rw_name)')
            .is('deleted_at', null)
            .order('period_month', { ascending: false })
        ).data || []
      : [];

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Data Sampah MASAGI');
    sheet.columns = [
      { header: 'RW', key: 'rw', width: 14 },
      { header: 'Periode', key: 'period', width: 14 },
      { header: 'Rumah Memilah', key: 'sorting', width: 16 },
      { header: 'Total Rumah', key: 'total', width: 14 },
      { header: 'Organik (kg)', key: 'organic', width: 14 },
      { header: 'Anorganik (kg)', key: 'inorganic', width: 16 },
      { header: 'Residu (kg)', key: 'residue', width: 14 },
      { header: 'Jelantah (L)', key: 'jelantah', width: 14 },
    ];

    for (const r of rows) {
      sheet.addRow({
        rw: r.masagi_rw?.rw_name || '-',
        period: r.period_month,
        sorting: r.sorting_households,
        total: r.total_households,
        organic: Number(r.organic_kg || 0),
        inorganic: Number(r.inorganic_kg || 0),
        residue: Number(r.residue_kg || 0),
        jelantah: Number(r.jelantah_liter || 0),
      });
    }

    const buffer = await workbook.xlsx.writeBuffer();
    return {
      fileName: `masagi-data-sampah-${new Date().toISOString().slice(0, 10)}.xlsx`,
      base64: Buffer.from(buffer).toString('base64'),
    };
  });
}

/**
 * Import data sampah bulanan dari file Excel (.xlsx) via `exceljs`.
 */
export async function importSampahExcelAction(formData) {
  return actionWrapper(async () => {
    const ctx = await requireModuleRole('masagi');
    const file = formData.get('file');
    if (!file || typeof file !== 'object') {
      throw new AppActionError('File Excel (.xlsx) wajib dipilih.', 'VALIDATION_ERROR');
    }

    const db = getSupabaseAdminClient();
    if (!db) throw new AppActionError('Konfigurasi database server belum aktif.', 'CONFIG_ERROR');

    const arrayBuffer = await file.arrayBuffer();
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(arrayBuffer);
    const sheet = workbook.worksheets[0];
    if (!sheet) throw new AppActionError('Worksheet Excel kosong.', 'VALIDATION_ERROR');

    const { data: rwRows } = await db.from('masagi_rw').select('id, rw_code, rw_name');
    const rwMap = new Map();
    for (const rw of rwRows || []) {
      rwMap.set(rw.id.toLowerCase(), rw.id);
      rwMap.set(rw.rw_code.toLowerCase(), rw.id);
      rwMap.set(rw.rw_name.toLowerCase(), rw.id);
    }

    const records = [];
    sheet.eachRow((row, rowNumber) => {
      if (rowNumber === 1) return;
      const rwRaw = String(row.getCell(1).value || '').trim().toLowerCase();
      const rwId = rwMap.get(rwRaw);
      const period = String(row.getCell(2).value || '').trim().slice(0, 10);
      if (!rwId || !/^\d{4}-\d{2}-\d{2}$/.test(period)) return;

      records.push({
        id: `mtr_${nanoid(12)}`,
        rw_id: rwId,
        period_month: period,
        sorting_households: Number(row.getCell(3).value || 0),
        total_households: Number(row.getCell(4).value || 0),
        organic_kg: Number(row.getCell(5).value || 0),
        inorganic_kg: Number(row.getCell(6).value || 0),
        residue_kg: Number(row.getCell(7).value || 0),
        jelantah_liter: Number(row.getCell(8).value || 0),
        created_by: ctx.profile.id,
        deleted_at: null,
      });
    });

    if (records.length === 0) {
      throw new AppActionError('Tidak ada baris valid yang dapat diimpor dari file Excel.', 'VALIDATION_ERROR');
    }

    const { error } = await db
      .from('masagi_monthly_metrics')
      .upsert(records, { onConflict: 'rw_id,period_month' });
    if (error) throw new AppActionError('Gagal mengimpor data ke database.', 'DB_ERROR');

    await writeAuditLog({
      moduleId: 'masagi',
      actorId: ctx.profile.id,
      actorEmail: ctx.profile.email,
      actorRole: ctx.profile.role,
      action: 'IMPORT_EXCEL',
      targetTable: 'masagi_monthly_metrics',
      afterJson: { importedRows: records.length },
    });

    await refreshDashboardMaterializedView('masagi');
    revalidatePath('/masagi');
    revalidatePath('/admin/masagi');
    return { importedRows: records.length };
  });
}
