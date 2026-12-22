'use client';

import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { getPublicHouseholdsMasked } from '@/modules/masagi/actions/public/getMasagiPublic';
import { useDebounce } from '@/hooks/useDebounce';
import { formatDate } from '@/lib/formatters';
import { Badge } from '@/ui/Badge';
import { Button } from '@/ui/Button';
import { DataTable } from '@/ui/DataTable';
import { Input, Select } from '@/ui/Input';

const STATUS_BADGE = {
  konsisten: { label: 'Konsisten', variant: 'success' },
  memilah: { label: 'Memilah', variant: 'primary' },
  belum_memilah: { label: 'Belum Memilah', variant: 'warning' },
};

/**
 * Tabel monitoring rumah untuk SELURUH RW (bukan hanya RW 04).
 * Filter berjenjang RW -> RT -> Status, pencarian kode rumah, pagination server-side,
 * dan data warga sensitif sudah di-masking di level view database.
 */
export function AllRwMonitoringTable({ rwList = [], initialData }) {
  const [rwId, setRwId] = useState('');
  const [rtCode, setRtCode] = useState('');
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 350);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(
    initialData || { items: [], total: 0, page: 1, pageSize: 10 }
  );

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      const res = await getPublicHouseholdsMasked({
        rwId,
        rtCode,
        status,
        search: debouncedSearch,
        page,
        pageSize: 10,
      });
      if (active) {
        setData(res);
        setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [rwId, rtCode, status, debouncedSearch, page]);

  const totalPages = Math.max(1, Math.ceil((data.total || 0) / (data.pageSize || 10)));

  const columns = [
    { key: 'rw_name', label: 'RW' },
    { key: 'rt_code', label: 'RT', render: (r) => `RT ${r.rt_code}` },
    { key: 'house_code', label: 'Kode Rumah (Anonim)' },
    {
      key: 'sorting_status',
      label: 'Status Pemilahan',
      render: (r) => {
        const meta = STATUS_BADGE[r.sorting_status] || STATUS_BADGE.belum_memilah;
        return <Badge variant={meta.variant}>{meta.label}</Badge>;
      },
    },
    {
      key: 'last_monitored_at',
      label: 'Pemantauan Terakhir',
      render: (r) => <span className="text-xs text-[var(--muted)]">{formatDate(r.last_monitored_at)}</span>,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Select
          aria-label="Filter RW"
          value={rwId}
          onChange={(e) => {
            setRwId(e.target.value);
            setRtCode('');
            setPage(1);
          }}
        >
          <option value="">Semua RW</option>
          {rwList.map((rw) => (
            <option key={rw.id} value={rw.id}>
              {rw.rw_name} {rw.is_piloting ? '(Piloting)' : ''}
            </option>
          ))}
        </Select>

        <Input
          aria-label="Filter RT"
          placeholder="Filter RT (mis. 01)"
          value={rtCode}
          onChange={(e) => {
            setRtCode(e.target.value);
            setPage(1);
          }}
        />

        <Select
          aria-label="Filter Status Pemilahan"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="">Semua Status</option>
          <option value="konsisten">Konsisten</option>
          <option value="memilah">Memilah</option>
          <option value="belum_memilah">Belum Memilah</option>
        </Select>

        <div className="relative">
          <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[var(--muted)]" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Cari kode rumah..."
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] py-2 pr-3 pl-9 text-sm text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
          />
        </div>
      </div>

      <DataTable
        columns={columns}
        rows={data.items}
        emptyMessage={loading ? 'Memuat data monitoring rumah...' : 'Belum ada data rumah terpantau.'}
      />

      <div className="flex items-center justify-between text-xs text-[var(--muted)]">
        <span>
          Halaman {page} dari {totalPages} ({data.total} rumah anonim)
        </span>
        <div className="flex gap-2">
          <Button size="sm" variant="secondary" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Sebelumnya
          </Button>
          <Button
            size="sm"
            variant="secondary"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Berikutnya
          </Button>
        </div>
      </div>
    </div>
  );
}
