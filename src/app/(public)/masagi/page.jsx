import { MasagiPublicPage } from '@/modules/masagi/public/MasagiPublicPage';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Program MASAGI — Monitoring Sampah',
};

export default async function MasagiRoutePage({ searchParams }) {
  const params = await searchParams;
  return <MasagiPublicPage searchParams={params} />;
}
