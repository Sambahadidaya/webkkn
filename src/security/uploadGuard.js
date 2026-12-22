import { fileTypeFromBuffer } from 'file-type';
import sharp from 'sharp';
import { nanoid } from 'nanoid';
import { APP_CONFIG } from '@/config/appConfig';
import { AppActionError } from '@/core/actionWrapper';

const ALLOWED_IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);

/**
 * Pipeline Upload Gambar Aman (5 Tahap Wajib):
 * 1. Cek ukuran file
 * 2. Verifikasi magic bytes menggunakan `file-type`
 * 3. Re-encode ke WebP & strip seluruh metadata EXIF/GPS menggunakan `sharp`
 * 4. Rename acak menggunakan `nanoid`
 * 5. Mengembalikan buffer WebP bersih beserta metadata untuk disimpan ke Supabase Storage
 *
 * @param {File|Buffer} fileInput
 * @param {object} [options]
 * @param {string} [options.folder='uploads']
 * @param {number} [options.maxBytes]
 * @param {number} [options.maxWidth=1920]
 * @param {number} [options.quality=82]
 */
export async function processSecureImageUpload(
  fileInput,
  {
    folder = 'uploads',
    maxBytes = APP_CONFIG.uploadLimits.imageMaxBytes,
    maxWidth = 1920,
    quality = 82,
  } = {}
) {
  if (!fileInput) {
    throw new AppActionError('File gambar wajib diunggah.', 'VALIDATION_ERROR');
  }

  const rawBuffer = Buffer.isBuffer(fileInput)
    ? fileInput
    : Buffer.from(await fileInput.arrayBuffer());

  // Tahap 1: Cek ukuran file
  if (rawBuffer.byteLength === 0) {
    throw new AppActionError('File gambar kosong.', 'VALIDATION_ERROR');
  }
  if (rawBuffer.byteLength > maxBytes) {
    const maxMb = (maxBytes / (1024 * 1024)).toFixed(0);
    throw new AppActionError(`Ukuran file melebihi batas maksimal ${maxMb} MB.`, 'FILE_TOO_LARGE');
  }

  // Tahap 2: Verifikasi magic bytes (abaikan ekstensi & header Content-Type browser)
  const detected = await fileTypeFromBuffer(rawBuffer);
  if (!detected || !ALLOWED_IMAGE_MIMES.has(detected.mime)) {
    throw new AppActionError(
      'Format file tidak valid. Hanya gambar JPG, PNG, WebP, atau AVIF asli yang diizinkan.',
      'INVALID_FILE_TYPE'
    );
  }

  // Tahap 3: Re-encode WebP & buang EXIF/GPS (menetralkan payload polyglot)
  const cleanBuffer = await sharp(rawBuffer, { failOn: 'truncated' })
    .rotate() // auto-orient sebelum metadata dihapus
    .resize({ width: maxWidth, withoutEnlargement: true })
    .webp({ quality })
    .toBuffer();

  // Tahap 4: Rename acak dengan nanoid
  const safeFolder = String(folder).replace(/[^a-z0-9/_-]/gi, '').replace(/^\/+|\/+$/g, '');
  const fileName = `${nanoid(18)}.webp`;
  const storagePath = safeFolder ? `${safeFolder}/${fileName}` : fileName;

  return {
    buffer: cleanBuffer,
    storagePath,
    mimeType: 'image/webp',
    sizeBytes: cleanBuffer.byteLength,
  };
}
