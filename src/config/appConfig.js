/**
 * Konfigurasi aplikasi non-rahasia (aman dikirim sebagai props ke Client Component).
 */
export const APP_CONFIG = {
  siteName: 'Kelurahan Sukaluyu',
  siteTagline: 'Kecamatan Cibeunying Kaler, Kota Bandung',
  siteDescription:
    'Portal informasi resmi, berita terkini, dan pemantauan pengelolaan sampah MASAGI Kelurahan Sukaluyu.',
  address: 'Jl. Rereng Wulung No. 1, Sukaluyu, Kec. Cibeunying Kaler, Kota Bandung',
  officeHours: 'Senin – Jumat, 08.00 – 15.30 WIB',
  uploadLimits: {
    imageMaxBytes: 5 * 1024 * 1024, // 5 MB
    documentMaxBytes: 10 * 1024 * 1024, // 10 MB
  },
  pagination: {
    defaultPageSize: 12,
    maxPageSize: 100,
  },
  sync: {
    windowDays: 90,
  },
};
