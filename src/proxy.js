import { NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';

function applySecurityHeaders(response, pathname) {
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');

  if (pathname.startsWith('/admin') || pathname.startsWith('/portal')) {
    response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  }

  return response;
}

/**
 * Next.js 16 Proxy (`src/proxy.js`, bukan middleware.js).
 * - Stealth 404 untuk `/admin/*`: tanpa sesi & role admin aktif -> rewrite `/not-found` (HTTP 404).
 * - Anti-indeks (`X-Robots-Tag: noindex, nofollow`) untuk `/admin/*` dan `/portal/*`.
 * - Header keamanan standar pada seluruh respons.
 */
export async function proxy(request) {
  const { pathname } = request.nextUrl;

  if (!pathname.startsWith('/admin')) {
    const res = NextResponse.next();
    return applySecurityHeaders(res, pathname);
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

  // Jika env Supabase belum terkonfigurasi, blokir akses /admin/* secara stealth 404
  if (!supabaseUrl || !supabaseAnonKey) {
    const notFoundRes = NextResponse.rewrite(new URL('/not-found', request.url), { status: 404 });
    return applySecurityHeaders(notFoundRes, pathname);
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    const notFoundRes = NextResponse.rewrite(new URL('/not-found', request.url), { status: 404 });
    return applySecurityHeaders(notFoundRes, pathname);
  }

  // Pastikan akun terdaftar sebagai admin aktif di core_profiles
  const { data: profile } = await supabase
    .from('core_profiles')
    .select('role, is_active')
    .eq('id', user.id)
    .maybeSingle();

  if (!profile || !profile.is_active) {
    const notFoundRes = NextResponse.rewrite(new URL('/not-found', request.url), { status: 404 });
    return applySecurityHeaders(notFoundRes, pathname);
  }

  // Cek MFA AAL2 jika admin sudah mengaktifkan 2FA
  try {
    const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    if (aal && aal.nextLevel === 'aal2' && aal.currentLevel !== 'aal2') {
      const notFoundRes = NextResponse.rewrite(new URL('/not-found', request.url), { status: 404 });
      return applySecurityHeaders(notFoundRes, pathname);
    }
  } catch {
    // Abaikan jika MFA belum diaktifkan pada proyek Supabase
  }

  return applySecurityHeaders(response, pathname);
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|icons/|manifest.webmanifest|sw.js).*)',
  ],
};
