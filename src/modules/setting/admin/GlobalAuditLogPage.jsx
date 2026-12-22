'use client';

import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { listGlobalAuditLogsAction } from '@/modules/setting/actions/admin/globalAuditActions';
import { useDebounce } from '@/hooks/useDebounce';
import { formatDateTime } from '@/lib/formatters';
import { Badge } from '@/ui/Badge';
import { Button } from '@/ui/Button';
import { DataTable } from '@/ui/DataTable';
import { SkeletonTable } from '@/ui/Skeleton';

export function GlobalAuditLogPage() {
  const [moduleId, setModuleId] = useState('all');
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 350);
  const [page, setPage] = useState(1);
  const [result, setResult] = useState({ items: [], total: 0, page: 1, pageSize: 20 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      const res = await listGlobalAuditLogsAction({
        moduleId,
        search: debouncedSearch,
        page,
        pageSize: 20,
      });
      if (active && res.ok && res.data) {
        setResult(res.data);
      }
      if (active) setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [moduleId, debouncedSearch, page]);

  const totalPages = Math.max(1, Math.ceil((result.total || 0) / (result.pageSize || 20)));

  const columns = [
    {
      key: 'created_at',
      label: 'Waktu',
      render: (row) => (
        <span className="font-mono text-[11px] whitespace-nowrap text-text-secondary">
          {formatDateTime(row.created_at)}
        </span>
      ),
    },
    {
      key: 'module_id',
      label: 'Modul',
      render: (row) => <Badge variant="primary">{row.module_id}</Badge>,
    },
    {
      key: 'actor_email',
      label: 'Aktor',
      render: (row) => (
        <div>
          <p className="text-xs font-medium text-text-primary">{row.actor_email || 'Sistem'}</p>
          <p className="text-[11px] text-text-muted">{row.actor_role}</p>
        </div>
      ),
    },
    {
      key: 'action',
      label: 'Aksi',
      render: (row) => <Badge variant="info">{row.action}</Badge>,
    },
    {
      key: 'target_table',
      label: 'Target',
      render: (row) => (
        <span className="font-mono text-[11px] text-text-muted">
          {row.target_table || '-'} {row.target_id ? `(${row.target_id.slice(0, 12)})` : ''}
        </span>
      ),
    },
    {
      key: 'ip_hash',
      label: 'IP Hash',
      render: (row) => (
        <code className="font-mono text-[11px] text-text-muted">
          {(row.ip_hash || '-').slice(0, 12)}
        </code>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-semibold text-text-primary">Global Audit Log</h1>
        <p className="text-xs text-text-muted">
          Rekam jejak seluruh aktivitas admin lintas modul (append-only, tidak dapat diubah atau dihapus).
        </p>
      </div>

      {/* Filter Bar Kompak (h-8 sesuai standar webmoduler1) */}
      <div className="grid gap-2.5 sm:grid-cols-3">
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute top-2 left-2.5 h-4 w-4 text-text-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Cari email aktor, aksi, atau tabel target..."
            className="h-8 w-full rounded-md border border-border-strong bg-surface pr-3 pl-8 text-xs text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none"
          />
        </div>
        <select
          aria-label="Filter modul"
          value={moduleId}
          onChange={(e) => {
            setModuleId(e.target.value);
            setPage(1);
          }}
          className="h-8 w-full rounded-md border border-border-strong bg-surface px-2.5 text-xs text-text-primary focus:border-accent focus:outline-none"
        >
          <option value="all">Semua Modul</option>
          <option value="core">Core / Auth</option>
          <option value="beranda">Beranda</option>
          <option value="berita">Berita</option>
          <option value="masagi">MASAGI</option>
          <option value="setting">Setting</option>
          <option value="profile">Profile</option>
        </select>
      </div>

      {loading ? (
        <SkeletonTable rows={8} />
      ) : (
        <div className="wm1-reveal">
          <DataTable
            columns={columns}
            rows={result.items}
            emptyMessage="Belum ada catatan audit yang cocok."
          />
        </div>
      )}

      <div className="flex items-center justify-between text-xs text-text-muted">
        <span className="tabular-nums">
          Halaman {page} dari {totalPages} ({result.total} catatan)
        </span>
        <div className="flex gap-1.5">
          <Button
            size="sm"
            variant="secondary"
            className="h-7 px-2.5"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Sebelumnya
          </Button>
          <Button
            size="sm"
            variant="secondary"
            className="h-7 px-2.5"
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
