import { getPublicNavItems } from '@/core/registry';
import { APP_CONFIG } from '@/config/appConfig';
import { PublicNavbar } from '@/components/layout/PublicNavbar';
import { PublicFooter } from '@/components/layout/PublicFooter';
import { createSupabaseServerClient } from '@/db/supabaseServer';

async function getActiveSocialLinks() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from('beranda_social_links')
    .select('id, platform, label, url')
    .eq('is_active', true)
    .order('sort_order', { ascending: true });
  return data || [];
}

/**
 * Pembungkus halaman publik standar (Surface 2: Editorial Storytelling).
 * Terisolasi via [data-surface="public"]. Zero WatermelonDB, zero tombol login admin.
 */
export async function PublicShell({ children }) {
  const navItems = getPublicNavItems();
  const socialLinks = await getActiveSocialLinks();

  return (
    <div
      data-surface="public"
      className="flex min-h-screen flex-col overflow-x-clip bg-canvas text-text-primary"
    >
      <PublicNavbar navItems={navItems} siteName={APP_CONFIG.siteName} />
      <main className="flex-1">{children}</main>
      <PublicFooter navItems={navItems} socialLinks={socialLinks} />
    </div>
  );
}
