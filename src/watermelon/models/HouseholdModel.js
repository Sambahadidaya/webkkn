import { Model } from '@nozbe/watermelondb';

export class HouseholdModel extends Model {
  static table = 'households';

  get rwId() { return this._getRaw('rw_id'); }
  set rwId(val) { this._setRaw('rw_id', String(val || '')); }

  get rtCode() { return this._getRaw('rt_code'); }
  set rtCode(val) { this._setRaw('rt_code', String(val || '')); }

  get houseCode() { return this._getRaw('house_code'); }
  set houseCode(val) { this._setRaw('house_code', String(val || '')); }

  get headName() { return this._getRaw('head_name'); }
  set headName(val) { this._setRaw('head_name', String(val || '')); }

  get kkCount() { return Number(this._getRaw('kk_count') || 0); }
  set kkCount(val) { this._setRaw('kk_count', Number(val || 0)); }

  get memberCount() { return Number(this._getRaw('member_count') || 0); }
  set memberCount(val) { this._setRaw('member_count', Number(val || 0)); }

  get officerName() { return this._getRaw('officer_name'); }
  set officerName(val) { this._setRaw('officer_name', String(val || '')); }

  get sortingStatus() { return this._getRaw('sorting_status'); }
  set sortingStatus(val) { this._setRaw('sorting_status', String(val || 'belum_memilah')); }

  get notes() { return this._getRaw('notes'); }
  set notes(val) { this._setRaw('notes', String(val || '')); }

  get updatedAt() { return Number(this._getRaw('updated_at') || 0); }
  set updatedAt(val) { this._setRaw('updated_at', Number(val || Date.now())); }
}
