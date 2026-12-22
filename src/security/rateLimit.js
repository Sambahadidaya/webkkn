/**
 * Sliding-window in-memory rate limiter untuk proteksi brute-force login & mutasi sensitif.
 */
const buckets = new Map();

/**
 * Memeriksa apakah key masih dalam batas rate limit.
 * @param {string} key - Identifier unik (misal `login:${ipHash}:${email}`)
 * @param {object} [options]
 * @param {number} [options.maxAttempts=5]
 * @param {number} [options.windowMs=60000]
 * @returns {{ allowed: boolean, remaining: number, retryAfterSec: number }}
 */
export function checkRateLimit(key, { maxAttempts = 5, windowMs = 60_000 } = {}) {
  const now = Date.now();
  const windowStart = now - windowMs;
  const entries = (buckets.get(key) || []).filter((ts) => ts > windowStart);

  if (entries.length >= maxAttempts) {
    const oldest = entries[0];
    const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    buckets.set(key, entries);
    return { allowed: false, remaining: 0, retryAfterSec };
  }

  entries.push(now);
  buckets.set(key, entries);

  // Pembersihan berkala agar memori tidak membengkak
  if (buckets.size > 5000) {
    for (const [k, list] of buckets.entries()) {
      const fresh = list.filter((ts) => ts > windowStart);
      if (fresh.length === 0) buckets.delete(k);
      else buckets.set(k, fresh);
    }
  }

  return {
    allowed: true,
    remaining: Math.max(0, maxAttempts - entries.length),
    retryAfterSec: 0,
  };
}
