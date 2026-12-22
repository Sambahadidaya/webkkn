'use server';

import { revalidatePath } from 'next/cache';
import { nanoid } from 'nanoid';
import { actionWrapper, AppActionError } from '@/core/actionWrapper';
import { getSupabaseAdminClient } from '@/db/supabaseAdmin';
import { refreshDashboardMaterializedView } from '@/db/materializedViews';
import { requireModuleRole } from '@/security/rbac';
import { writeAuditLog } from '@/security/auditLogger';
import { sanitizePlainText } from '@/security/sanitize';
import { deleteModuleAsset, uploadModuleImage } from '@/services/storageService';
import {
  galleryItemSchema,
  mitraJelantahSchema,
  sarprasSchema,
} from '@/modules/masagi/schema/masagiSchema';

export async function listMasagiAssetsAdminAction() {
  return actionWrapper(async () => {
    await requireModuleRole('masagi');
    const db = getSupabaseAdminClient();
    if (!db) return { rwList: [], sarpras: [], mitra: [], gallery: [] };

    const [rwRes, sarprasRes, mitraRes, galleryRes] = await Promise.all([
      db.from('masagi_rw').select('id, rw_code, rw_name, is_piloting').order('rw_code', { ascending: true }),
      db.from('masagi_sarpras').select('*').order('created_at', { ascending: false }).limit(80),
      db.from('masagi_mitra_jelantah').select('*').order('created_at', { ascending: false }).limit(80),
      db.from('masagi_gallery').select('*').order('created_at', { ascending: false }).limit(80),
    ]);

    return {
      rwList: rwRes.data || [],
      sarpras: sarprasRes.data || [],
      mitra: mitraRes.data || [],
      gallery: galleryRes.data || [],
    };
  });
}

export async function createSarprasAction(rawInput) {
  return actionWrapper(async () => {
    const ctx = await requireModuleRole('masagi');
    const input = sarprasSchema.parse(rawInput);
    const db = getSupabaseAdminClient();
    if (!db) throw new AppActionError('Konfigurasi database server belum aktif.', 'CONFIG_ERROR');

    const id = `srp_${nanoid(12)}`;
    const { data, error } = await db
      .from('masagi_sarpras')
      .insert({
        id,
        rw_id: input.rwId,
        item_name: sanitizePlainText(input.itemName),
        category: sanitizePlainText(input.category),
        quantity: input.quantity,
        condition_status: input.conditionStatus,
        location_note: sanitizePlainText(input.locationNote),
        is_active: true,
      })
      .select('*')
      .single();

    if (error) throw new AppActionError('Gagal menambah data sarpras.', 'DB_ERROR');

    await writeAuditLog({
      moduleId: 'masagi',
      actorId: ctx.profile.id,
      actorEmail: ctx.profile.email,
      actorRole: ctx.profile.role,
      action: 'CREATE',
      targetTable: 'masagi_sarpras',
      targetId: id,
      afterJson: { item_name: data.item_name, condition_status: data.condition_status },
    });

    await refreshDashboardMaterializedView('masagi');
    revalidatePath('/masagi');
    return data;
  });
}

export async function createMitraJelantahAction(rawInput) {
  return actionWrapper(async () => {
    const ctx = await requireModuleRole('masagi');
    const input = mitraJelantahSchema.parse(rawInput);
    const db = getSupabaseAdminClient();
    if (!db) throw new AppActionError('Konfigurasi database server belum aktif.', 'CONFIG_ERROR');

    const id = `mtrj_${nanoid(10)}`;
    const { data, error } = await db
      .from('masagi_mitra_jelantah')
      .insert({
        id,
        name: sanitizePlainText(input.name),
        rw_id: input.rwId || null,
        address: sanitizePlainText(input.address),
        contact_phone: sanitizePlainText(input.contactPhone),
        map_url: input.mapUrl,
        operating_hours: sanitizePlainText(input.operatingHours),
        is_active: true,
      })
      .select('*')
      .single();

    if (error) throw new AppActionError('Gagal menambah mitra jelantah.', 'DB_ERROR');

    await writeAuditLog({
      moduleId: 'masagi',
      actorId: ctx.profile.id,
      actorEmail: ctx.profile.email,
      actorRole: ctx.profile.role,
      action: 'CREATE',
      targetTable: 'masagi_mitra_jelantah',
      targetId: id,
      afterJson: { name: data.name },
    });

    await refreshDashboardMaterializedView('masagi');
    revalidatePath('/masagi');
    return data;
  });
}

export async function uploadMasagiGalleryAction(formData) {
  return actionWrapper(async () => {
    const ctx = await requireModuleRole('masagi');
    const input = galleryItemSchema.parse({
      title: formData.get('title'),
      caption: formData.get('caption') || '',
      category: formData.get('category') || 'kegiatan',
      rwId: formData.get('rwId') || '',
      isFeaturedMap: formData.get('isFeaturedMap') === 'true',
    });

    const imageFile = formData.get('image');
    const uploaded = await uploadModuleImage({
      moduleId: 'masagi',
      bucket: 'masagi',
      folder: input.isFeaturedMap ? 'peta' : 'galeri',
      file: imageFile,
      uploadedBy: ctx.profile.id,
      maxWidth: 1920,
    });

    const db = getSupabaseAdminClient();
    if (!db) {
      await deleteModuleAsset('masagi', uploaded.storagePath);
      throw new AppActionError('Konfigurasi database server belum aktif.', 'CONFIG_ERROR');
    }

    const id = `gal_${nanoid(12)}`;
    const { data, error } = await db
      .from('masagi_gallery')
      .insert({
        id,
        title: sanitizePlainText(input.title),
        caption: sanitizePlainText(input.caption),
        category: input.category,
        image_url: uploaded.publicUrl,
        storage_path: uploaded.storagePath,
        rw_id: input.rwId || null,
        is_featured_map: input.isFeaturedMap,
        is_active: true,
      })
      .select('*')
      .single();

    if (error) {
      await deleteModuleAsset('masagi', uploaded.storagePath);
      throw new AppActionError('Gagal menyimpan item galeri/peta.', 'DB_ERROR');
    }

    await writeAuditLog({
      moduleId: 'masagi',
      actorId: ctx.profile.id,
      actorEmail: ctx.profile.email,
      actorRole: ctx.profile.role,
      action: 'CREATE',
      targetTable: 'masagi_gallery',
      targetId: id,
      afterJson: { title: data.title, is_featured_map: data.is_featured_map },
    });

    revalidatePath('/masagi');
    return data;
  });
}
