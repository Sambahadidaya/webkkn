'use client';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faFacebook,
  faInstagram,
  faTiktok,
  faWhatsapp,
  faXTwitter,
  faYoutube,
} from '@fortawesome/free-brands-svg-icons';
import { cn } from '@/lib/cn';

const PLATFORM_ICON_MAP = {
  instagram: faInstagram,
  facebook: faFacebook,
  youtube: faYoutube,
  tiktok: faTiktok,
  whatsapp: faWhatsapp,
  x: faXTwitter,
};

/**
 * Komponen khusus ikon media sosial berbasis FontAwesome Brands.
 * Seluruh ikon UI lainnya wajib menggunakan `lucide-react`.
 */
export function SocialIcon({ platform, className }) {
  const icon = PLATFORM_ICON_MAP[String(platform || '').toLowerCase()] || faInstagram;
  return <FontAwesomeIcon icon={icon} className={cn('h-4 w-4', className)} aria-hidden="true" />;
}
