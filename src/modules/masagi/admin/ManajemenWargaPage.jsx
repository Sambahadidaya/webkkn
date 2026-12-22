'use client';

import { useEffect, useState } from 'react';
import { Database, RefreshCw, RotateCcw, Save } from 'lucide-react';
import { useAdminOfflineContext } from '@/components/providers/AdminOfflineProvider';
import { formatDateTime } from '@/lib/formatters';
import { Badge } from '@/ui/Badge';
import { Button } from '@/ui/Button';
import { Card, CardBody, CardHeader } from '@/ui/Card';
import { DataTable } from '@/ui/DataTable';
import { Input, Select } from '@/ui/Input';

/**
 * Manajemen Data Warga MASAGI berbasis Offline-First WatermelonDB.
 * Petugas dapat mencatat/mengubah data saat offline (PWA / Capacitor Android)
 * dan otomatis disinkronkan ke Supabase saat kembali online.
 */
export function ManajemenWargaPage() {
  const { isOnline, isSyncing, lastSyncedAt, syncError, triggerSync, resetCacheAndPull } =
    useAdminOfflineContext();

  const [localRows, setLocalRows] = useState([]);
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });
  const [form, setForm] = useState({
    rwId: 'rw_04',
    rtCode: '01',
    houseCode: '',
    headName: '',
    kkCount: 1,
    memberCount: 3,
    officerName: '',
    sortingStatus: 'memilah',
  });

  async function loadLocalHouseholds() {
    try {
      const { getAdminDatabase } = await import('@/watermelon');
      const db = getAdminDatabase();
      if (!db) return;
      const records = await db.get('households').query().fetch();
      setLocalRows(
        records.map((r) => ({
          id: r.id,
          rw_id: r.rwId,
          rt_code: r.rtCode,
          house_code: r.houseCode,
          head_name: r.headName,
          kk_count: r.kkCount,
          member_count: r.memberCount,
          sorting_status: r.sortingStatus,
          updated_at: r.updatedAt,
        }))
      );
    } catch (err) {
      console.error('[Load Local Households Error]', err);
    }
  }

  useEffect(() => {
    let active = true;
    import('@/watermelon')
      .then(({ getAdminDatabase }) => {
        const db = getAdminDatabase();
        return db ? db.get('households').query().fetch() : [];
      })
      .then((records) => {
        if (!active) return;
        setLocalRows(
          records.map((r) => ({
            id: r.id,
            rw_id: r.rwId,
            rt_code: r.rtCode,
            house_code: r.houseCode,
            head_name: r.headName,
            kk_count: r.kkCount,
            member_count: r.memberCount,
            sorting_status: r.sortingStatus,
            updated_at: r.updatedAt,
          }))
        );
      })
      .catch((err) => console.error('[Load Local Households Error]', err));
    return () => {
      active = false;
    };
  }, [lastSyncedAt]);

  async function handleAddLocalHousehold(e) {
    e.preventDefault();
    setStatusMsg({ type: '', text: '' });
    try {
      const { getAdminDatabase } = await import('@/watermelon');
      const db = getAdminDatabase();
      if (!db) throw new Error('Database lokal tidak tersedia.');

      await db.write(async () => {
        await db.get('households').create((record) => {
          record.rwId = form.rwId;
          record.rtCode = form.rtCode;
          record.houseCode = form.houseCode;
          record.headName = form.headName;
          record.kkCount = Number(form.kkCount || 1);
          record.memberCount = Number(form.memberCount || 1);
          record.officerName = form.officerName;
          record.sortingStatus = form.sortingStatus;
          record.notes = '';
          record.updatedAt = Date.now();
        });
      });

      setForm((f) => ({ ...f, houseCode: '', headName: '' }));
      await loadLocalHouseholds();

      if (isOnline) {
        const res = await triggerSync();
        setStatusMsg({
          type: res.ok ? 'success' : 'error',
          text: res.ok
            ? 'Data warga tersimpan & tersinkron ke server.'
            : 'Data tersimpan lokal (sinkronisasi akan dicoba ulang).',
        });
      } else {
        setStatusMsg({
          type: 'success',
          text: 'Mode Offline: data warga disimpan di WatermelonDB lokal dan siap sync saat online.',
        });
      }
    } catch (err) {
      setStatusMsg({ type: 'error', text: err?.message || 'Gagal menyimpan ke database lokal.' });
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-text-primary">
            Manajemen Data Warga (Offline-First)
          </h1>
          <p className="text-sm text-[var(--muted)]">
            Terhubung ke WatermelonDB lokal. Sinkron terakhir:{' '}
            {lastSyncedAt ? formatDateTime(lastSyncedAt) : 'Belum pernah'}.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            size="sm"
            disabled={!isOnline || isSyncing}
            onClick={async () => {
              await triggerSync();
              await loadLocalHouseholds();
            }}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            {isSyncing ? 'Menyinkronkan...' : 'Sync Sekarang'}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            disabled={isSyncing}
            onClick={async () => {
              await resetCacheAndPull();
              await loadLocalHouseholds();
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Cache Lokal
          </Button>
        </div>
      </div>

      {syncError ? (
        <div className="rounded-lg bg-[var(--warning-soft)] px-4 py-2.5 text-xs text-[var(--warning)]">
          Catatan Sinkronisasi: {syncError}
        </div>
      ) : null}

      {statusMsg.text ? (
        <div
          className={
            statusMsg.type === 'error'
              ? 'rounded-lg bg-[var(--danger-soft)] px-4 py-2.5 text-sm text-[var(--danger)]'
              : 'rounded-lg bg-[var(--success-soft)] px-4 py-2.5 text-sm text-[var(--success)]'
          }
        >
          {statusMsg.text}
        </div>
      ) : null}

      <Card>
        <CardHeader className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-[var(--text)]">
            <Database className="h-4 w-4 text-[var(--primary)]" />
            Tambah / Catat Pemantauan Rumah
          </h2>
          <Badge variant={isOnline ? 'success' : 'warning'}>
            {isOnline ? 'Online (Auto-Sync)' : 'Offline (Simpan Lokal)'}
          </Badge>
        </CardHeader>
        <CardBody>
          <form onSubmit={handleAddLocalHousehold} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Select
              id="warga-rw"
              label="RW"
              value={form.rwId}
              onChange={(e) => setForm((f) => ({ ...f, rwId: e.target.value }))}
            >
              {Array.from({ length: 12 }, (_, idx) => {
                const code = String(idx + 1).padStart(2, '0');
                return (
                  <option key={code} value={`rw_${code}`}>
                    RW {code}
                  </option>
                );
              })}
            </Select>
            <Input
              id="warga-rt"
              label="RT"
              required
              value={form.rtCode}
              onChange={(e) => setForm((f) => ({ ...f, rtCode: e.target.value }))}
            />
            <Input
              id="warga-code"
              label="Kode Rumah"
              required
              placeholder="RW04-RT01-012"
              value={form.houseCode}
              onChange={(e) => setForm((f) => ({ ...f, houseCode: e.target.value }))}
            />
            <Input
              id="warga-head"
              label="Nama Kepala Keluarga (Privat Admin)"
              value={form.headName}
              onChange={(e) => setForm((f) => ({ ...f, headName: e.target.value }))}
            />
            <Input
              id="warga-kk"
              label="Jumlah KK"
              type="number"
              min={0}
              value={form.kkCount}
              onChange={(e) => setForm((f) => ({ ...f, kkCount: e.target.value }))}
            />
            <Input
              id="warga-members"
              label="Jumlah Jiwa"
              type="number"
              min={0}
              value={form.memberCount}
              onChange={(e) => setForm((f) => ({ ...f, memberCount: e.target.value }))}
            />
            <Select
              id="warga-status"
              label="Status Pemilahan"
              value={form.sortingStatus}
              onChange={(e) => setForm((f) => ({ ...f, sortingStatus: e.target.value }))}
            >
              <option value="konsisten">Konsisten</option>
              <option value="memilah">Memilah</option>
              <option value="belum_memilah">Belum Memilah</option>
            </Select>
            <div className="flex items-end">
              <Button type="submit" className="w-full">
                <Save className="h-4 w-4" /> Simpan Data
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>

      <DataTable
        columns={[
          { key: 'rw_id', label: 'RW' },
          { key: 'rt_code', label: 'RT' },
          { key: 'house_code', label: 'Kode Rumah' },
          { key: 'head_name', label: 'Kepala Keluarga' },
          {
            key: 'sorting_status',
            label: 'Status',
            render: (r) => (
              <Badge variant={r.sorting_status === 'belum_memilah' ? 'warning' : 'success'}>
                {r.sorting_status}
              </Badge>
            ),
          },
          {
            key: 'updated_at',
            label: 'Diperbarui',
            render: (r) => <span className="text-xs text-[var(--muted)]">{formatDateTime(r.updated_at)}</span>,
          },
        ]}
        rows={localRows}
        emptyMessage="Belum ada data warga di cache lokal WatermelonDB."
      />
    </div>
  );
}
