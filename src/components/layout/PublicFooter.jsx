import Link from 'next/link';
import { Building2, Clock, MapPin } from 'lucide-react';
import { APP_CONFIG } from '@/config/appConfig';
import { SocialIcon } from '@/ui/SocialIcon';

const DEFAULT_SOCIAL_LINKS = [
  { id: 'ig', platform: 'instagram', label: 'Instagram', url: 'https://instagram.com' },
  { id: 'fb', platform: 'facebook', label: 'Facebook', url: 'https://facebook.com' },
  { id: 'yt', platform: 'youtube', label: 'YouTube', url: 'https://youtube.com' },
];

export function PublicFooter({ navItems = [], socialLinks = [] }) {
  const socials = socialLinks.length > 0 ? socialLinks : DEFAULT_SOCIAL_LINKS;

  return (
    <footer className="band-ink border-t border-border-subtle">
      <div className="mx-auto max-w-7xl px-4 pt-14 pb-8 sm:px-6 lg:px-8">
        {/* Grid 12 Kolom (5 + 3 + 4 sesuai standar webmoduler1) */}
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Kolom Brand & Kontak */}
          <div className="space-y-4 md:col-span-5">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-highlight text-highlight-contrast">
                <Building2 className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-base font-extrabold tracking-tight text-text-primary">
                  {APP_CONFIG.siteName}
                </h2>
                <p className="text-xs text-text-muted">{APP_CONFIG.siteTagline}</p>
              </div>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-text-secondary">
              {APP_CONFIG.siteDescription}
            </p>
            <div className="space-y-2 pt-1 text-xs text-text-muted">
              <p className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                <span>{APP_CONFIG.address}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-accent" />
                <span>{APP_CONFIG.officeHours}</span>
              </p>
            </div>
          </div>

          {/* Kolom Navigasi */}
          <div className="space-y-4 md:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
              Navigasi Portal
            </h3>
            <ul className="space-y-2.5 text-sm">
              {navItems.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-text-secondary transition-colors hover:text-accent"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Kolom Media Sosial Resmi */}
          <div className="space-y-4 md:col-span-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
              Media Sosial Resmi
            </h3>
            <p className="text-xs leading-relaxed text-text-muted">
              Ikuti kanal resmi Kelurahan Sukaluyu untuk pembaruan layanan masyarakat dan program lingkungan.
            </p>
            <div className="flex flex-wrap gap-2">
              {socials.map((soc) => (
                <a
                  key={soc.id || soc.url}
                  href={soc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={soc.label}
                  className="inline-flex items-center gap-2 rounded-md border border-border-strong bg-surface px-3 py-2 text-xs font-medium text-text-primary transition-colors hover:border-accent hover:text-accent"
                >
                  <SocialIcon platform={soc.platform} className="h-3.5 w-3.5" />
                  <span>{soc.label}</span>
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-5 text-xs text-text-muted">
          <span>
            &copy; {new Date().getFullYear()} {APP_CONFIG.siteName} — Kota Bandung.
          </span>
          <span>Portal Informasi Publik &amp; Transparansi MASAGI</span>
        </div>
      </div>
    </footer>
  );
}
