import { Model } from '@nozbe/watermelondb';

export class SyncQueueModel extends Model {
  static table = 'sync_queue';

  get entityTable() { return this._getRaw('entity_table'); }
  set entityTable(val) { this._setRaw('entity_table', String(val || '')); }

  get entityId() { return this._getRaw('entity_id'); }
  set entityId(val) { this._setRaw('entity_id', String(val || '')); }

  get operation() { return this._getRaw('operation'); }
  set operation(val) { this._setRaw('operation', String(val || 'upsert')); }

  get payloadJson() { return this._getRaw('payload_json'); }
  set payloadJson(val) { this._setRaw('payload_json', String(val || '{}')); }

  get createdAt() { return Number(this._getRaw('created_at') || 0); }
  set createdAt(val) { this._setRaw('created_at', Number(val || Date.now())); }
}
