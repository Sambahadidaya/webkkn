import { nanoid } from 'nanoid';
import { getSupabaseAdminClient } from '@/db/supabaseAdmin';
import { AppActionError } from '@/core/actionWrapper';
import { processSecureImageUpload } from '@/security/uploadGuard';

/**
 * Mengunggah gambar terverifikasi ke bucket Supabase Storage sesuai modul,
 * mencatat ke `core_site_assets`, dan opsional menghapus file lama agar tidak ada orphan file.
 */
export async function uploadModuleImage({
  moduleId,
  bucket,
  folder = 'media',
  file,
  uploadedBy = null,
  previousStoragePath = '',
  maxWidth = 1920,
}) {
  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    throw new AppActionError('Konfigurasi penyimpanan server belum aktif.', 'CONFIG_ERROR');
  }

  const processed = await processSecureImageUpload(file, { folder, maxWidth });

  const { error: uploadError } = await supabase.storage
    .from(bucket)
    .upload(processed.storagePath, processed.buffer, {
      contentType: processed.mimeType,
      cacheControl: '31536000',
      upsert: false,
    });

  if (uploadError) {
    console.error('[Storage Upload Error]', uploadError.message);
    throw new AppActionError('Gagal mengunggah file ke penyimpanan.', 'STORAGE_ERROR');
  }

  const { data: publicUrlData } = supabase.storage.from(bucket).getPublicUrl(processed.storagePath);
  const publicUrl = publicUrlData?.publicUrl || '';

  await supabase.from('core_site_assets').insert({
    id: `ast_${nanoid(14)}`,
    module_id: moduleId,
    bucket,
    storage_path: processed.storagePath,
    public_url: publicUrl,
    mime_type: processed.mimeType,
    size_bytes: processed.sizeBytes,
    uploaded_by: uploadedBy,
  });

  if (previousStoragePath && previousStoragePath !== processed.storagePath) {
    await deleteModuleAsset(bucket, previousStoragePath);
  }

  return {
    publicUrl,
    storagePath: processed.storagePath,
    sizeBytes: processed.sizeBytes,
    mimeType: processed.mimeType,
  };
}

/**
 * Menghapus file lama dari Supabase Storage & catatan `core_site_assets`.
 */
export async function deleteModuleAsset(bucket, storagePath) {
  if (!bucket || !storagePath) return;
  try {
    const supabase = getSupabaseAdminClient();
    if (!supabase) return;
    await supabase.storage.from(bucket).remove([storagePath]);
    await supabase.from('core_site_assets').delete().eq('storage_path', storagePath);
  } catch (err) {
    console.error('[Storage Cleanup Error]', err?.message || err);
  }
}
