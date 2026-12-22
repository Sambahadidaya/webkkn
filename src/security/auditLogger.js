import crypto from 'node:crypto';
import { headers } from 'next/headers';
import { nanoid } from 'nanoid';
import { getServerEnv } from '@/config/env';
import { getSupabaseAdminClient } from '@/db/supabaseAdmin';
import { createSupabaseServerClient } from '@/db/supabaseServer';

/**
 * Menghasilkan hash IP anonim menggunakan AUDIT_IP_SALT untuk kepatuhan privasi audit.
 */
export async function getHashedRequestIp() {
  try {
    const headerStore = await headers();
    const forwarded = headerStore.get('x-forwarded-for') || headerStore.get('x-real-ip') || '0.0.0.0';
    const ip = forwarded.split(',')[0].trim();
    const { AUDIT_IP_SALT } = getServerEnv();
    return crypto.createHash('sha256').update(`${AUDIT_IP_SALT}:${ip}`).digest('hex').slice(0, 32);
  } catch {
    return 'unknown';
  }
}

/**
 * Mencatat aktivitas mutasi ke `core_audit_logs` (append-only).
 *
 * @param {object} entry
 * @param {'core'|'beranda'|'berita'|'masagi'|'setting'|'profile'} entry.moduleId
 * @param {string|null} [entry.actorId]
 * @param {string|null} [entry.actorEmail]
 * @param {string} [entry.actorRole]
 * @param {string} entry.action
 * @param {string} [entry.targetTable]
 * @param {string} [entry.targetId]
 * @param {object|null} [entry.beforeJson]
 * @param {object|null} [entry.afterJson]
 */
export async function writeAuditLog({
  moduleId,
  actorId = null,
  actorEmail = null,
  actorRole = 'system',
  action,
  targetTable = '',
  targetId = '',
  beforeJson = null,
  afterJson = null,
}) {
  try {
    const supabase = getSupabaseAdminClient() || (await createSupabaseServerClient());
    if (!supabase) return { ok: false, skipped: true };

    const ipHash = await getHashedRequestIp();
    const { error } = await supabase.from('core_audit_logs').insert({
      id: `aud_${nanoid(16)}`,
      module_id: moduleId,
      actor_id: actorId,
      actor_email: actorEmail,
      actor_role: actorRole,
      action,
      target_table: targetTable,
      target_id: String(targetId || ''),
      before_json: beforeJson,
      after_json: afterJson,
      ip_hash: ipHash,
    });

    if (error) {
      console.error('[AuditLogger Error]', error.message);
      return { ok: false };
    }

    return { ok: true };
  } catch (err) {
    console.error('[AuditLogger Exception]', err?.message || err);
    return { ok: false };
  }
}
