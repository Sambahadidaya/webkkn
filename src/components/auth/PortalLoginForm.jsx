'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Building2, Eye, EyeOff, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import { loginAdminAction, verifyMfaAction } from '@/actions/authActions';
import { APP_CONFIG } from '@/config/appConfig';
import { Button } from '@/ui/Button';
import { Input } from '@/ui/Input';
import { ThemeToggle } from '@/ui/ThemeToggle';

/**
 * Surface 3 — Stealth Auth Portal (Split-Card Layout max-w-4xl sesuai standar webmoduler1).
 */
export function PortalLoginForm({ portalSlug }) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [mfaStep, setMfaStep] = useState(null);
  const [otpCode, setOtpCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleLoginSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await loginAdminAction({ email, password, portalSlug });
      if (!res.ok) {
        setError(res.error || 'Gagal masuk.');
        return;
      }

      if (res.data?.requiresMfa) {
        setMfaStep({
          factorId: res.data.factorId,
          redirectTo: res.data.redirectTo || '/admin',
        });
        return;
      }

      router.replace(res.data?.redirectTo || '/admin');
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  async function handleMfaSubmit(e) {
    e.preventDefault();
    if (!mfaStep) return;
    setError('');
    setLoading(true);
    try {
      const res = await verifyMfaAction({
        factorId: mfaStep.factorId,
        code: otpCode,
      });
      if (!res.ok) {
        setError(res.error || 'Kode 2FA tidak valid.');
        return;
      }
      router.replace(res.data?.redirectTo || mfaStep.redirectTo || '/admin');
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-canvas px-4 py-6 sm:px-6 lg:px-8">
      <main className="w-full max-w-4xl">
        <div className="grid grid-cols-1 overflow-hidden rounded-2xl border border-border-subtle bg-surface shadow-lg md:grid-cols-2">
          {/* Sisi Visual / Identitas Instansi */}
          <div className="relative flex flex-col justify-between overflow-hidden bg-text-primary p-6 text-text-inverse sm:p-8">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-md bg-highlight text-highlight-contrast">
                <Building2 className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-extrabold tracking-tight">{APP_CONFIG.siteName}</p>
                <p className="text-[11px] opacity-75">Kota Bandung</p>
              </div>
            </div>

            <div className="my-8 space-y-3">
              <div className="flex items-center gap-2.5">
                <span className="h-0.5 w-8 bg-highlight" aria-hidden="true" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-highlight">
                  Akses Internal
                </span>
              </div>
              <h2 className="text-2xl font-black tracking-tight sm:text-3xl">
                Panel Administrasi Terpadu
              </h2>
              <p className="text-xs leading-relaxed opacity-80 sm:text-sm">
                Kelola konten beranda, berita kelurahan, monitoring lingkungan MASAGI, dan tata kelola akun secara aman.
              </p>
            </div>

            <div className="flex flex-wrap gap-2 border-t border-white/15 pt-4 text-[11px] opacity-80">
              <span className="inline-flex items-center gap-1.5 rounded border border-white/20 px-2 py-0.5">
                <ShieldCheck className="h-3 w-3 text-highlight" />
                RBAC &amp; Audit Log
              </span>
              <span className="inline-flex items-center gap-1.5 rounded border border-white/20 px-2 py-0.5">
                <Lock className="h-3 w-3 text-highlight" />
                2FA TOTP Ready
              </span>
            </div>
          </div>

          {/* Sisi Form Autentikasi */}
          <div className="flex flex-col justify-between p-6 sm:p-8">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded border border-border-subtle bg-surface-muted px-2 py-0.5 text-[11px] font-medium text-text-secondary">
                {mfaStep ? <ShieldCheck className="h-3.5 w-3.5 text-accent" /> : <Lock className="h-3.5 w-3.5 text-accent" />}
                {mfaStep ? 'Langkah 2/2 — 2FA' : 'Otentikasi Petugas'}
              </span>
              <ThemeToggle />
            </div>

            <div className="my-6 space-y-5">
              <div className="space-y-1">
                <h1 className="text-lg font-semibold text-text-primary">
                  {mfaStep ? 'Verifikasi 2FA (TOTP)' : 'Masuk ke Panel Admin'}
                </h1>
                <p className="text-xs text-text-muted">
                  {mfaStep
                    ? 'Masukkan 6 digit kode dari aplikasi authenticator Anda.'
                    : 'Akses terbatas khusus petugas terotorisasi Kelurahan Sukaluyu.'}
                </p>
              </div>

              {error ? (
                <div className="rounded-md border border-danger/30 bg-[var(--danger-soft)] px-3 py-2 text-xs font-medium text-danger">
                  {error}
                </div>
              ) : null}

              {!mfaStep ? (
                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <Input
                    id="portal-email"
                    label="Email Petugas"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="petugas@sukaluyu.go.id"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  <Input
                    id="portal-password"
                    label="Kata Sandi"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    placeholder="Minimal 8 karakter"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    rightElement={
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Sembunyikan sandi' : 'Lihat sandi'}
                        className="inline-flex h-7 w-7 items-center justify-center rounded text-text-muted hover:text-text-primary"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    }
                  />
                  <Button type="submit" size="lg" disabled={loading} className="w-full">
                    <KeyRound className="h-4 w-4" />
                    {loading ? 'Memverifikasi...' : 'Masuk'}
                  </Button>
                </form>
              ) : (
                <form onSubmit={handleMfaSubmit} className="space-y-4">
                  <Input
                    id="portal-otp"
                    label="Kode OTP 6 Digit"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    placeholder="000000"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  />
                  <Button
                    type="submit"
                    size="lg"
                    disabled={loading || otpCode.length !== 6}
                    className="w-full"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    {loading ? 'Memeriksa...' : 'Verifikasi & Masuk'}
                  </Button>
                </form>
              )}
            </div>

            <p className="border-t border-border-subtle pt-4 text-center text-[11px] text-text-muted">
              Seluruh aktivitas akses dicatat secara otomatis pada audit log sistem.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
