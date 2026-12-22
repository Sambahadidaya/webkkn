'use client';

import { useEffect, useState } from 'react';
import { ImagePlus, Plus } from 'lucide-react';
import {
  createMitraJelantahAction,
  createSarprasAction,
  listMasagiAssetsAdminAction,
  uploadMasagiGalleryAction,
} from '@/modules/masagi/actions/admin/asetActions';
import { Badge } from '@/ui/Badge';
import { Button } from '@/ui/Button';
import { Card, CardBody, CardHeader } from '@/ui/Card';
import { DataTable } from '@/ui/DataTable';
import { Input, Select } from '@/ui/Input';

export function ManajemenLainnyaPage() {
  const [data, setData] = useState({ rwList: [], sarpras: [], mitra: [], gallery: [] });
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });

  const [sarprasForm, setSarprasForm] = useState({
    rwId: 'rw_04',
    itemName: '',
    quantity: 1,
    conditionStatus: 'layak',
  });

  const [mitraForm, setMitraForm] = useState({
    name: '',
    address: '',
    mapUrl: '',
    operatingHours: '',
  });

  const [galleryForm, setGalleryForm] = useState({
    title: '',
    category: 'kegiatan',
    isFeaturedMap: false,
  });
  const [galleryFile, setGalleryFile] = useState(null);

  async function loadAll() {
    const res = await listMasagiAssetsAdminAction();
    if (res.ok && res.data) setData(res.data);
  }

  useEffect(() => {
    let active = true;
    listMasagiAssetsAdminAction().then((res) => {
      if (active && res.ok && res.data) setData(res.data);
    });
    return () => {
      active = false;
    };
  }, []);

  async function handleAddSarpras(e) {
    e.preventDefault();
    const res = await createSarprasAction(sarprasForm);
    setStatusMsg({
      type: res.ok ? 'success' : 'error',
      text: res.ok ? 'Sarpras ditambahkan.' : res.error,
    });
    if (res.ok) {
      setSarprasForm((s) => ({ ...s, itemName: '' }));
      await loadAll();
    }
  }

  async function handleAddMitra(e) {
    e.preventDefault();
    const res = await createMitraJelantahAction(mitraForm);
    setStatusMsg({
      type: res.ok ? 'success' : 'error',
      text: res.ok ? 'Mitra jelantah ditambahkan (QR otomatis dibuat dari map_url).' : res.error,
    });
    if (res.ok) {
      setMitraForm({ name: '', address: '', mapUrl: '', operatingHours: '' });
      await loadAll();
    }
  }

  async function handleUploadGallery(e) {
    e.preventDefault();
    if (!galleryFile) {
      setStatusMsg({ type: 'error', text: 'Pilih file gambar terlebih dahulu.' });
      return;
    }
    const fd = new FormData();
    fd.append('title', galleryForm.title);
    fd.append('category', galleryForm.category);
    fd.append('isFeaturedMap', String(galleryForm.isFeaturedMap));
    fd.append('image', galleryFile);
    const res = await uploadMasagiGalleryAction(fd);
    setStatusMsg({
      type: res.ok ? 'success' : 'error',
      text: res.ok ? 'Gambar peta/galeri berhasil diunggah (WebP).' : res.error,
    });
    if (res.ok) {
      setGalleryForm({ title: '', category: 'kegiatan', isFeaturedMap: false });
      setGalleryFile(null);
      await loadAll();
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg font-semibold text-text-primary">
          Manajemen Lainnya (Sarpras, Mitra Jelantah, Peta &amp; Galeri)
        </h1>
        <p className="text-sm text-[var(--muted)]">
          Kelola aset pendukung program MASAGI untuk seluruh RW.
        </p>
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

      {/* Sarpras */}
      <Card>
        <CardHeader>
          <h2 className="text-sm font-semibold text-[var(--text)]">Sarana &amp; Prasarana (Sarpras)</h2>
        </CardHeader>
        <CardBody className="space-y-4">
          <form onSubmit={handleAddSarpras} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5 items-end">
            <Select
              label="RW"
              value={sarprasForm.rwId}
              onChange={(e) => setSarprasForm((s) => ({ ...s, rwId: e.target.value }))}
            >
              {data.rwList.map((rw) => (
                <option key={rw.id} value={rw.id}>
                  {rw.rw_name}
                </option>
              ))}
            </Select>
            <Input
              label="Nama Sarpras"
              required
              value={sarprasForm.itemName}
              onChange={(e) => setSarprasForm((s) => ({ ...s, itemName: e.target.value }))}
            />
            <Input
              label="Jumlah"
              type="number"
              min={0}
              value={sarprasForm.quantity}
              onChange={(e) => setSarprasForm((s) => ({ ...s, quantity: e.target.value }))}
            />
            <Select
              label="Kondisi"
              value={sarprasForm.conditionStatus}
              onChange={(e) => setSarprasForm((s) => ({ ...s, conditionStatus: e.target.value }))}
            >
              <option value="layak">Layak</option>
              <option value="perlu_perbaikan">Perlu Perbaikan</option>
              <option value="rusak">Rusak</option>
            </Select>
            <Button type="submit">
              <Plus className="h-4 w-4" /> Tambah
            </Button>
          </form>

          <DataTable
            columns={[
              { key: 'rw_id', label: 'RW' },
              { key: 'item_name', label: 'Item' },
              { key: 'quantity', label: 'Jumlah' },
              {
                key: 'condition_status',
                label: 'Kondisi',
                render: (r) => (
                  <Badge variant={r.condition_status === 'layak' ? 'success' : 'warning'}>
                    {r.condition_status}
                  </Badge>
                ),
              },
            ]}
            rows={data.sarpras}
            emptyMessage="Belum ada data sarpras."
          />
        </CardBody>
      </Card>

      {/* Mitra Jelantah */}
      <Card>
        <CardHeader>
          <h2 className="text-sm font-semibold text-[var(--text)]">Mitra Penampung Jelantah</h2>
        </CardHeader>
        <CardBody className="space-y-4">
          <form onSubmit={handleAddMitra} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 items-end">
            <Input
              label="Nama Mitra"
              required
              value={mitraForm.name}
              onChange={(e) => setMitraForm((m) => ({ ...m, name: e.target.value }))}
            />
            <Input
              label="Alamat"
              value={mitraForm.address}
              onChange={(e) => setMitraForm((m) => ({ ...m, address: e.target.value }))}
            />
            <Input
              label="URL Google Maps (untuk QR)"
              type="url"
              required
              placeholder="https://maps.google.com/..."
              value={mitraForm.mapUrl}
              onChange={(e) => setMitraForm((m) => ({ ...m, mapUrl: e.target.value }))}
            />
            <Button type="submit">
              <Plus className="h-4 w-4" /> Tambah Mitra
            </Button>
          </form>

          <DataTable
            columns={[
              { key: 'name', label: 'Nama Mitra' },
              { key: 'address', label: 'Alamat' },
              { key: 'map_url', label: 'Map URL' },
            ]}
            rows={data.mitra}
            emptyMessage="Belum ada mitra jelantah."
          />
        </CardBody>
      </Card>

      {/* Peta & Galeri */}
      <Card>
        <CardHeader>
          <h2 className="flex items-center gap-2 text-sm font-semibold text-[var(--text)]">
            <ImagePlus className="h-4 w-4 text-[var(--primary)]" />
            Unggah Peta Wilayah / Galeri Kegiatan
          </h2>
        </CardHeader>
        <CardBody>
          <form onSubmit={handleUploadGallery} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 items-end">
            <Input
              label="Judul"
              required
              value={galleryForm.title}
              onChange={(e) => setGalleryForm((g) => ({ ...g, title: e.target.value }))}
            />
            <Select
              label="Kategori"
              value={galleryForm.category}
              onChange={(e) => setGalleryForm((g) => ({ ...g, category: e.target.value }))}
            >
              <option value="kegiatan">Kegiatan</option>
              <option value="peta">Peta Wilayah</option>
              <option value="sarpras">Sarpras</option>
              <option value="edukasi">Edukasi</option>
            </Select>
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-[var(--text)]">File Gambar</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setGalleryFile(e.target.files?.[0] || null)}
                className="text-xs text-[var(--muted)]"
              />
            </div>
            <Button type="submit">Unggah WebP</Button>
          </form>
        </CardBody>
      </Card>
    </div>
  );
}
