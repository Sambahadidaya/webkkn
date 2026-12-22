import { PublicShell } from '@/components/layout/PublicShell';

/**
 * Layout permanen untuk seluruh halaman publik (/, /berita, /masagi).
 * Menjaga PublicNavbar & PublicFooter tetap terpasang tanpa re-mount saat pindah halaman,
 * sehingga perpindahan antar menu publik terasa instan dengan loading.jsx.
 */
export default function PublicGroupLayout({ children }) {
  return <PublicShell>{children}</PublicShell>;
}
