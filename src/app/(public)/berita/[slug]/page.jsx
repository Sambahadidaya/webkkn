import { BeritaDetailPage } from '@/modules/berita/public/BeritaDetailPage';

export const dynamic = 'force-dynamic';

export default async function BeritaSlugRoutePage({ params }) {
  const { slug } = await params;
  return <BeritaDetailPage slug={slug} />;
}
