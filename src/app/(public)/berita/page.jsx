import { BeritaListPage } from '@/modules/berita/public/BeritaListPage';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Berita Kelurahan',
};

export default async function BeritaRoutePage({ searchParams }) {
  const params = await searchParams;
  return <BeritaListPage searchParams={params} />;
}
