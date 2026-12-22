import { getMasagiAuditLogs } from '@/modules/masagi/actions/admin/masagiDashboard';
import { formatDateTime } from '@/lib/formatters';
import { Badge } from '@/ui/Badge';
import { DataTable } from '@/ui/DataTable';

export async function MasagiLogPage() {
  const res = await getMasagiAuditLogs();
  const rows = res.data || [];

  const columns = [
    { key: 'created_at', label: 'Waktu', render: (r) => <span className="text-xs whitespace-nowrap">{formatDateTime(r.created_at)}</span> },
    { key: 'actor_email', label: 'Aktor' },
    { key: 'action', label: 'Aksi', render: (r) => <Badge variant="info">{r.action}</Badge> },
    { key: 'target_table', label: 'Tabel' },
    { key: 'target_id', label: 'Target ID' },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-semibold text-text-primary">Audit Log Modul MASAGI</h1>
        <p className="text-xs text-text-muted">
          Riwayat mutasi data sampah, sinkronisasi warga offline, sarpras, mitra, dan galeri.
        </p>
      </div>
      <DataTable columns={columns} rows={rows} emptyMessage="Belum ada aktivitas pada modul MASAGI." />
    </div>
  );
}
