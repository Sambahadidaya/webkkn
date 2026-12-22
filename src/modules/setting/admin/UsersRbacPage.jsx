'use client';

import { useEffect, useState } from 'react';
import { ShieldCheck, ShieldOff, UserPlus } from 'lucide-react';
import { ALL_ADMIN_ROLES, ROLE_LABELS } from '@/config/roles';
import { formatDateTime } from '@/lib/formatters';
import {
  createAdminUserAction,
  listAdminUsersAction,
  toggleAdminActiveAction,
  updateAdminRoleAction,
} from '@/modules/setting/actions/admin/userRbacActions';
import { Badge } from '@/ui/Badge';
import { Button } from '@/ui/Button';
import { DataTable } from '@/ui/DataTable';
import { Input, Select } from '@/ui/Input';
import { Modal } from '@/ui/Modal';
import { SkeletonTable } from '@/ui/Skeleton';

export function UsersRbacPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    role: 'admin_berita',
  });

  async function loadUsers() {
    setLoading(true);
    const res = await listAdminUsersAction();
    if (res.ok) setUsers(res.data || []);
    setLoading(false);
  }

  useEffect(() => {
    let active = true;
    listAdminUsersAction().then((res) => {
      if (!active) return;
      if (res.ok) setUsers(res.data || []);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  async function handleCreateUser(e) {
    e.preventDefault();
    setSubmitting(true);
    setFeedback({ type: '', message: '' });
    const res = await createAdminUserAction(form);
    setSubmitting(false);

    if (!res.ok) {
      setFeedback({ type: 'error', message: res.error || 'Gagal membuat akun.' });
      return;
    }

    setModalOpen(false);
    setForm({ fullName: '', email: '', password: '', role: 'admin_berita' });
    setFeedback({ type: 'success', message: 'Akun admin baru berhasil dibuat.' });
    await loadUsers();
  }

  async function handleRoleChange(userId, nextRole) {
    setFeedback({ type: '', message: '' });
    const res = await updateAdminRoleAction({ userId, role: nextRole });
    if (!res.ok) {
      setFeedback({ type: 'error', message: res.error || 'Gagal mengubah role.' });
      return;
    }
    setFeedback({ type: 'success', message: 'Role admin berhasil diperbarui.' });
    await loadUsers();
  }

  async function handleToggleActive(userId, currentActive) {
    setFeedback({ type: '', message: '' });
    const res = await toggleAdminActiveAction({ userId, isActive: !currentActive });
    if (!res.ok) {
      setFeedback({ type: 'error', message: res.error || 'Gagal mengubah status aktif.' });
      return;
    }
    setFeedback({
      type: 'success',
      message: !currentActive ? 'Akun diaktifkan.' : 'Akun dinonaktifkan.',
    });
    await loadUsers();
  }

  const columns = [
    {
      key: 'full_name',
      label: 'Nama & Email',
      render: (row) => (
        <div>
          <p className="font-medium text-text-primary">{row.full_name || '-'}</p>
          <p className="text-[11px] text-text-muted">{row.email}</p>
        </div>
      ),
    },
    {
      key: 'role',
      label: 'Role RBAC',
      render: (row) => (
        <select
          aria-label={`Ubah role untuk ${row.email}`}
          value={row.role}
          onChange={(e) => handleRoleChange(row.id, e.target.value)}
          className="h-8 rounded-md border border-border-strong bg-surface px-2 text-xs text-text-primary focus:border-accent focus:outline-none"
        >
          {ALL_ADMIN_ROLES.map((r) => (
            <option key={r} value={r}>
              {ROLE_LABELS[r]}
            </option>
          ))}
        </select>
      ),
    },
    {
      key: 'mfa_enabled',
      label: '2FA',
      render: (row) =>
        row.mfa_enabled ? (
          <Badge variant="success" showDot={false}>
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" /> Aktif
          </Badge>
        ) : (
          <Badge variant="warning" showDot={false}>
            <ShieldOff className="h-3.5 w-3.5 text-amber-500" /> Belum
          </Badge>
        ),
    },
    {
      key: 'is_active',
      label: 'Status',
      render: (row) => (
        <Badge variant={row.is_active ? 'success' : 'danger'}>
          {row.is_active ? 'Aktif' : 'Nonaktif'}
        </Badge>
      ),
    },
    {
      key: 'last_login_at',
      label: 'Login Terakhir',
      render: (row) => <span className="font-mono text-[11px] text-text-muted">{formatDateTime(row.last_login_at)}</span>,
    },
    {
      key: 'actions',
      label: 'Aksi',
      render: (row) => (
        <Button
          size="sm"
          variant={row.is_active ? 'secondary' : 'primary'}
          onClick={() => handleToggleActive(row.id, row.is_active)}
        >
          {row.is_active ? 'Nonaktifkan' : 'Aktifkan'}
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-text-primary">Manajemen Akun Admin &amp; RBAC</h1>
          <p className="text-xs text-text-muted">
            Buat akun admin baru, atur peran per modul, dan kelola status aktif akun.
          </p>
        </div>
        <Button size="sm" onClick={() => setModalOpen(true)}>
          <UserPlus className="h-3.5 w-3.5" />
          Tambah Admin
        </Button>
      </div>

      {feedback.message ? (
        <div
          className={
            feedback.type === 'error'
              ? 'rounded-md border border-danger/30 bg-[var(--danger-soft)] px-3.5 py-2.5 text-xs font-medium text-danger'
              : 'rounded-md border border-border-subtle bg-[var(--success-soft)] px-3.5 py-2.5 text-xs font-medium text-[var(--success)]'
          }
        >
          {feedback.message}
        </div>
      ) : null}

      {loading ? (
        <SkeletonTable rows={6} />
      ) : (
        <div className="wm1-reveal">
          <DataTable
            columns={columns}
            rows={users}
            emptyMessage="Belum ada akun admin terdaftar."
          />
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Buat Akun Admin Baru">
        <form onSubmit={handleCreateUser} className="space-y-3.5">
          <Input
            id="new-admin-name"
            label="Nama Lengkap"
            required
            value={form.fullName}
            onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
          />
          <Input
            id="new-admin-email"
            label="Email"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
          />
          <Input
            id="new-admin-password"
            label="Kata Sandi Awal"
            type="password"
            minLength={8}
            required
            value={form.password}
            onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
          />
          <Select
            id="new-admin-role"
            label="Role Modul"
            value={form.role}
            onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
          >
            {ALL_ADMIN_ROLES.map((r) => (
              <option key={r} value={r}>
                {ROLE_LABELS[r]}
              </option>
            ))}
          </Select>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Menyimpan...' : 'Simpan Akun'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
