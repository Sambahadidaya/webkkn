import { ZodError } from 'zod';

/**
 * Error terkendali yang pesannya aman ditampilkan ke pengguna.
 */
export class AppActionError extends Error {
  /**
   * @param {string} message
   * @param {string} [code]
   */
  constructor(message, code = 'BAD_REQUEST') {
    super(message);
    this.name = 'AppActionError';
    this.code = code;
  }
}

/**
 * Membungkus setiap Next.js Server Action agar selalu mengembalikan
 * format respons seragam `{ ok, data, error, code? }` tanpa membocorkan
 * pesan error mentah PostgreSQL / Supabase ke klien.
 *
 * @template T
 * @param {() => Promise<T>} handler
 * @returns {Promise<{ ok: boolean, data: T | null, error: string | null, code?: string }>}
 */
export async function actionWrapper(handler) {
  try {
    const data = await handler();
    return { ok: true, data, error: null };
  } catch (err) {
    if (err instanceof AppActionError) {
      return {
        ok: false,
        data: null,
        error: err.message,
        code: err.code,
      };
    }

    if (err instanceof ZodError) {
      const firstIssue = err.issues?.[0];
      return {
        ok: false,
        data: null,
        error: firstIssue?.message || 'Data masukan tidak valid.',
        code: 'VALIDATION_ERROR',
      };
    }

    // Log detail error hanya di server
    console.error('[ActionError]', err?.message || err);

    return {
      ok: false,
      data: null,
      error: 'Terjadi kesalahan pada server. Silakan coba lagi.',
      code: 'INTERNAL_ERROR',
    };
  }
}
