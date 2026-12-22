import QRCode from 'qrcode';

/**
 * Menghasilkan QR Code sebagai Data URL PNG base64 (digunakan untuk 2FA TOTP & Mitra Jelantah).
 * @param {string} payload
 * @param {object} [options]
 * @returns {Promise<string>}
 */
export async function generateQrDataUrl(payload, options = {}) {
  if (!payload || typeof payload !== 'string') return '';
  try {
    return await QRCode.toDataURL(payload, {
      errorCorrectionLevel: 'M',
      margin: 2,
      width: options.width || 220,
      color: {
        dark: '#0f172a',
        light: '#ffffff',
      },
    });
  } catch (err) {
    console.error('[QR Service Error]', err?.message || err);
    return '';
  }
}
