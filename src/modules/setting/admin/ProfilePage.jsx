'use client';

import { useEffect, useState } from 'react';
import { KeyRound, QrCode, ShieldCheck, ShieldOff, User } from 'lucide-react';
import { ROLE_LABELS } from '@/config/roles';
import {
  changePasswordAction,
  disableTotpMfaAction,
  enrollTotpMfaAction,
  getMyProfileAction,
  updateMyProfileNameAction,
  verifyTotpEnrollmentAction,
} from '@/modules/setting/actions/admin/profileActions';
import { Badge } from '@/ui/Badge';
import { Button } from '@/ui/Button';
import { Card, CardBody, CardHeader } from '@/ui/Card';
import { Input } from '@/ui/Input';
import { PageDashboardSkeleton } from '@/ui/Skeleton';

export function ProfilePage() {
  const [profile, setProfile] = useState(null);
  const [factors, setFactors] = useState([]);
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });

  // Form Ganti Sandi (wajib sandi lama)
  const [pwdForm, setPwdForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [savingPwd, setSavingPwd] = useState(false);

  // State Enroll 2FA TOTP
  const [enrollData, setEnrollData] = useState(null);
  const [otpCode, setOtpCode] = useState('');
  const [mfaBusy, setMfaBusy] = useState(false);

  async function loadProfile() {
    setLoading(true);
    const res = await getMyProfileAction();
    if (res.ok && res.data) {
      setProfile(res.data.profile);
      setFullName(res.data.profile?.full_name || '');
      setFactors(res.data.totpFactors || []);
    }
    setLoading(false);
  }

  useEffect(() => {
    let active = true;
    getMyProfileAction().then((res) => {
      if (!active) return;
      if (res.ok && res.data) {
        setProfile(res.data.profile);
        setFullName(res.data.profile?.full_name || '');
        setFactors(res.data.totpFactors || []);
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  async function handleSaveName(e) {
    e.preventDefault();
    setStatusMsg({ type: '', text: '' });
    const res = await updateMyProfileNameAction({ fullName });
    if (!res.ok) {
      setStatusMsg({ type: 'error', text: res.error || 'Gagal memperbarui nama.' });
      return;
    }
    setStatusMsg({ type: 'success', text: 'Nama profil berhasil diperbarui.' });
    await loadProfile();
  }

  async function handleChangePassword(e) {
    e.preventDefault();
    setSavingPwd(true);
    setStatusMsg({ type: '', text: '' });
    const res = await changePasswordAction(pwdForm);
    setSavingPwd(false);

    if (!res.ok) {
      setStatusMsg({ type: 'error', text: res.error || 'Gagal mengganti kata sandi.' });
      return;
    }

    setPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    setStatusMsg({ type: 'success', text: 'Kata sandi berhasil diperbarui.' });
  }

  async function handleStartMfaEnroll() {
    setMfaBusy(true);
    setStatusMsg({ type: '', text: '' });
    const res = await enrollTotpMfaAction();
    setMfaBusy(false);
    if (!res.ok) {
      setStatusMsg({ type: 'error', text: res.error || 'Gagal memulai aktivasi 2FA.' });
      return;
    }
    setEnrollData(res.data);
  }

  async function handleVerifyEnroll(e) {
    e.preventDefault();
    if (!enrollData?.factorId) return;
    setMfaBusy(true);
    setStatusMsg({ type: '', text: '' });
    const res = await verifyTotpEnrollmentAction({
      factorId: enrollData.factorId,
      code: otpCode,
    });
    setMfaBusy(false);

    if (!res.ok) {
      setStatusMsg({ type: 'error', text: res.error || 'Kode OTP tidak valid.' });
      return;
    }

    setEnrollData(null);
    setOtpCode('');
    setStatusMsg({ type: 'success', text: '2FA (TOTP) berhasil diaktifkan.' });
    await loadProfile();
  }

  async function handleDisableMfa(factorId) {
    setMfaBusy(true);
    setStatusMsg({ type: '', text: '' });
    const res = await disableTotpMfaAction({ factorId });
    setMfaBusy(false);
    if (!res.ok) {
      setStatusMsg({ type: 'error', text: res.error || 'Gagal menonaktifkan 2FA.' });
      return;
    }
    setStatusMsg({ type: 'success', text: 'Faktor 2FA berhasil dinonaktifkan.' });
    await loadProfile();
  }

  if (loading) {
    return <PageDashboardSkeleton />;
  }

  const verifiedFactors = factors.filter((f) => f.status === 'verified');

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-semibold text-text-primary">Profil, Sandi &amp; 2FA</h1>
        <p className="text-xs text-text-muted">
          Kelola identitas akun Anda, perbarui kata sandi dengan verifikasi sandi lama, dan aktifkan autentikasi dua faktor (TOTP).
        </p>
      </div>

      {statusMsg.text ? (
        <div
          className={
            statusMsg.type === 'error'
              ? 'rounded-md border border-danger/30 bg-[var(--danger-soft)] px-3.5 py-2.5 text-xs font-medium text-danger'
              : 'rounded-md border border-border-subtle bg-[var(--success-soft)] px-3.5 py-2.5 text-xs font-medium text-[var(--success)]'
          }
        >
          {statusMsg.text}
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <h2 className="flex items-center gap-2 text-sm font-semibold text-text-primary">
              <User className="h-4 w-4 text-accent" />
              Informasi Akun
            </h2>
            <Badge variant="primary">{ROLE_LABELS[profile?.role] || profile?.role}</Badge>
          </CardHeader>
          <CardBody>
            <form onSubmit={handleSaveName} className="space-y-3.5">
              <Input id="profile-email" label="Email" value={profile?.email || ''} disabled />
              <Input
                id="profile-name"
                label="Nama Lengkap"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
              <Button type="submit">Simpan Nama</Button>
            </form>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="flex items-center gap-2 text-sm font-semibold text-text-primary">
              <KeyRound className="h-4 w-4 text-accent" />
              Ganti Kata Sandi
            </h2>
          </CardHeader>
          <CardBody>
            <form onSubmit={handleChangePassword} className="space-y-3.5">
              <Input
                id="current-password"
                label="Kata Sandi Lama (Wajib)"
                type="password"
                required
                value={pwdForm.currentPassword}
                onChange={(e) => setPwdForm((p) => ({ ...p, currentPassword: e.target.value }))}
              />
              <Input
                id="new-password"
                label="Kata Sandi Baru"
                type="password"
                minLength={8}
                required
                value={pwdForm.newPassword}
                onChange={(e) => setPwdForm((p) => ({ ...p, newPassword: e.target.value }))}
              />
              <Input
                id="confirm-password"
                label="Konfirmasi Kata Sandi Baru"
                type="password"
                minLength={8}
                required
                value={pwdForm.confirmPassword}
                onChange={(e) => setPwdForm((p) => ({ ...p, confirmPassword: e.target.value }))}
              />
              <Button type="submit" disabled={savingPwd}>
                {savingPwd ? 'Memverifikasi...' : 'Perbarui Kata Sandi'}
              </Button>
            </form>
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <h2 className="flex items-center gap-2 text-sm font-semibold text-text-primary">
            <QrCode className="h-4 w-4 text-accent" />
            Autentikasi Dua Faktor (2FA TOTP)
          </h2>
          <Badge variant={verifiedFactors.length > 0 ? 'success' : 'warning'} showDot={false}>
            {verifiedFactors.length > 0 ? (
              <>
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" /> 2FA Aktif
              </>
            ) : (
              <>
                <ShieldOff className="h-3.5 w-3.5 text-amber-500" /> Belum Aktif
              </>
            )}
          </Badge>
        </CardHeader>
        <CardBody className="space-y-4">
          <p className="text-xs text-text-muted">
            Gunakan Google Authenticator, Authy, atau aplikasi TOTP lainnya untuk melindungi akun admin Anda.
          </p>

          {verifiedFactors.length > 0 ? (
            <div className="space-y-2">
              {verifiedFactors.map((factor) => (
                <div
                  key={factor.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border-subtle bg-surface-muted/50 px-3 py-2.5"
                >
                  <div>
                    <p className="text-xs font-semibold text-text-primary">{factor.friendlyName}</p>
                    <p className="text-[11px] text-text-muted">Status: Terverifikasi (AAL2)</p>
                  </div>
                  <Button
                    size="sm"
                    variant="danger"
                    disabled={mfaBusy}
                    onClick={() => handleDisableMfa(factor.id)}
                  >
                    Nonaktifkan 2FA
                  </Button>
                </div>
              ))}
            </div>
          ) : !enrollData ? (
            <Button onClick={handleStartMfaEnroll} disabled={mfaBusy}>
              <QrCode className="h-4 w-4" />
              {mfaBusy ? 'Menyiapkan QR Code...' : 'Aktifkan 2FA Sekarang'}
            </Button>
          ) : (
            <div className="grid items-center gap-5 md:grid-cols-2">
              <div className="flex flex-col items-center gap-2 rounded-md border border-border-subtle bg-surface-muted p-4">
                {enrollData.qrDataUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={enrollData.qrDataUrl}
                    alt="QR Code 2FA TOTP"
                    className="h-48 w-48 rounded-md bg-white p-2"
                  />
                ) : null}
                <p className="text-center text-[11px] text-text-muted">
                  Kode manual: <code className="font-mono text-text-primary">{enrollData.secret}</code>
                </p>
              </div>
              <form onSubmit={handleVerifyEnroll} className="space-y-3.5">
                <Input
                  id="enroll-otp"
                  label="Masukkan 6 Digit Kode OTP"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  placeholder="000000"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                />
                <div className="flex gap-2">
                  <Button type="submit" disabled={mfaBusy || otpCode.length !== 6}>
                    {mfaBusy ? 'Memverifikasi...' : 'Verifikasi & Aktifkan'}
                  </Button>
                  <Button variant="secondary" onClick={() => setEnrollData(null)}>
                    Batal
                  </Button>
                </div>
              </form>
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
