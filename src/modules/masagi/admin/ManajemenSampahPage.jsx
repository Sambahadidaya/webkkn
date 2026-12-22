'use client';

import { useEffect, useState } from 'react';
import { Download, Save, Upload } from 'lucide-react';
import {
  exportSampahExcelAction,
  importSampahExcelAction,
  listMonthlyMetricsAdminAction,
  saveMonthlyMetricAction,
} from '@/modules/masagi/actions/admin/sampahActions';
import { formatNumber } from '@/lib/formatters';
import { Button } from '@/ui/Button';
import { Card, CardBody, CardHeader } from '@/ui/Card';
import { DataTable } from '@/ui/DataTable';
import { Input, Select } from '@/ui/Input';

export function ManajemenSampahPage() {
  const [rwList, setRwList] = useState([]);
  const [metrics, setMetrics] = useState([]);
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });
  const [busy, setBusy] = useState(false);

  const [form, setForm] = useState({
    rwId: 'rw_04',
    periodMonth: `${new Date().toISOString().slice(0, 7)}-01`,
    sortingHouseholds: 0,
    totalHouseholds: 0,
    organicKg: 0,
    inorganicKg: 0,
    residueKg: 0,
    jelantahLiter: 0,
  });

  async function loadData() {
    const res = await listMonthlyMetricsAdminAction();
    if (res.ok && res.data) {
      setRwList(res.data.rwList || []);
      setMetrics(res.data.metrics || []);
      if (res.data.rwList?.length > 0 && !form.rwId) {
        setForm((f) => ({ ...f, rwId: res.data.rwList[0].id }));
      }
    }
  }

  useEffect(() => {
    let active = true;
    listMonthlyMetricsAdminAction().then((res) => {
      if (!active || !res.ok || !res.data) return;
      setRwList(res.data.rwList || []);
      setMetrics(res.data.metrics || []);
    });
    return () => {
      active = false;
    };
  }, []);

  async function handleSave(e) {
    e.preventDefault();
    setBusy(true);
    setStatusMsg({ type: '', text: '' });
    const res = await saveMonthlyMetricAction(form);
    setBusy(false);
    if (!res.ok) {
      setStatusMsg({ type: 'error', text: res.error || 'Gagal menyimpan data sampah.' });
      return;
    }
    setStatusMsg({ type: 'success', text: 'Data metrik sampah bulanan berhasil disimpan.' });
    await loadData();
  }

  async function handleExportExcel() {
    setBusy(true);
    const res = await exportSampahExcelAction();
    setBusy(false);
    if (!res.ok || !res.data?.base64) {
      setStatusMsg({ type: 'error', text: res.error || 'Gagal mengekspor Excel.' });
      return;
    }
    const bytes = Uint8Array.from(atob(res.data.base64), (c) => c.charCodeAt(0));
    const blob = new Blob([bytes], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = res.data.fileName;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleImportExcel(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setStatusMsg({ type: '', text: '' });
    const fd = new FormData();
    fd.append('file', file);
    const res = await importSampahExcelAction(fd);
    setBusy(false);
    e.target.value = '';
    if (!res.ok) {
      setStatusMsg({ type: 'error', text: res.error || 'Gagal mengimpor file Excel.' });
      return;
    }
    setStatusMsg({
      type: 'success',
      text: `Berhasil mengimpor ${res.data?.importedRows || 0} baris data sampah.`,
    });
    await loadData();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-text-primary">Manajemen Data Sampah</h1>
          <p className="text-xs text-text-muted">
            Input metrik bulanan lintas RW serta import/export Excel (.xlsx) menggunakan ExcelJS.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" disabled={busy} onClick={handleExportExcel}>
            <Download className="h-4 w-4" /> Export Excel
          </Button>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[var(--primary)] px-4 py-2 text-sm font-medium text-[var(--primary-foreground)] hover:bg-[var(--primary-hover)]">
            <Upload className="h-4 w-4" />
            Import Excel
            <input type="file" accept=".xlsx" className="hidden" onChange={handleImportExcel} />
          </label>
        </div>
      </div>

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
        <CardHeader>
          <h2 className="text-sm font-semibold text-[var(--text)]">Input / Perbarui Metrik Bulanan</h2>
        </CardHeader>
        <CardBody>
          <form onSubmit={handleSave} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Select
              id="sampah-rw"
              label="RW"
              value={form.rwId}
              onChange={(e) => setForm((f) => ({ ...f, rwId: e.target.value }))}
            >
              {rwList.map((rw) => (
                <option key={rw.id} value={rw.id}>
                  {rw.rw_name}
                </option>
              ))}
            </Select>
            <Input
              id="sampah-period"
              label="Periode (YYYY-MM-DD)"
              type="date"
              required
              value={form.periodMonth}
              onChange={(e) => setForm((f) => ({ ...f, periodMonth: e.target.value }))}
            />
            <Input
              id="sampah-sorting"
              label="Rumah Memilah"
              type="number"
              min={0}
              value={form.sortingHouseholds}
              onChange={(e) => setForm((f) => ({ ...f, sortingHouseholds: e.target.value }))}
            />
            <Input
              id="sampah-total-hh"
              label="Total Rumah"
              type="number"
              min={0}
              value={form.totalHouseholds}
              onChange={(e) => setForm((f) => ({ ...f, totalHouseholds: e.target.value }))}
            />
            <Input
              id="sampah-organic"
              label="Organik (kg)"
              type="number"
              step="0.1"
              min={0}
              value={form.organicKg}
              onChange={(e) => setForm((f) => ({ ...f, organicKg: e.target.value }))}
            />
            <Input
              id="sampah-inorganic"
              label="Anorganik (kg)"
              type="number"
              step="0.1"
              min={0}
              value={form.inorganicKg}
              onChange={(e) => setForm((f) => ({ ...f, inorganicKg: e.target.value }))}
            />
            <Input
              id="sampah-residue"
              label="Residu (kg)"
              type="number"
              step="0.1"
              min={0}
              value={form.residueKg}
              onChange={(e) => setForm((f) => ({ ...f, residueKg: e.target.value }))}
            />
            <Input
              id="sampah-jelantah"
              label="Jelantah (Liter)"
              type="number"
              step="0.1"
              min={0}
              value={form.jelantahLiter}
              onChange={(e) => setForm((f) => ({ ...f, jelantahLiter: e.target.value }))}
            />
            <div className="sm:col-span-2 lg:col-span-4">
              <Button type="submit" disabled={busy}>
                <Save className="h-4 w-4" /> Simpan Metrik
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>

      <DataTable
        columns={[
          { key: 'rw', label: 'RW', render: (r) => r.masagi_rw?.rw_name || r.rw_id },
          { key: 'period_month', label: 'Periode' },
          { key: 'sorting_households', label: 'Memilah', render: (r) => formatNumber(r.sorting_households) },
          { key: 'organic_kg', label: 'Organik (kg)', render: (r) => formatNumber(r.organic_kg, 1) },
          { key: 'inorganic_kg', label: 'Anorganik (kg)', render: (r) => formatNumber(r.inorganic_kg, 1) },
          { key: 'residue_kg', label: 'Residu (kg)', render: (r) => formatNumber(r.residue_kg, 1) },
          { key: 'jelantah_liter', label: 'Jelantah (L)', render: (r) => formatNumber(r.jelantah_liter, 1) },
        ]}
        rows={metrics}
        emptyMessage="Belum ada data metrik sampah."
      />
    </div>
  );
}
