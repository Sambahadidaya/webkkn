import { Model } from '@nozbe/watermelondb';

export class WasteMetricModel extends Model {
  static table = 'waste_metrics';

  get rwId() { return this._getRaw('rw_id'); }
  set rwId(val) { this._setRaw('rw_id', String(val || '')); }

  get periodMonth() { return this._getRaw('period_month'); }
  set periodMonth(val) { this._setRaw('period_month', String(val || '')); }

  get sortingHouseholds() { return Number(this._getRaw('sorting_households') || 0); }
  set sortingHouseholds(val) { this._setRaw('sorting_households', Number(val || 0)); }

  get totalHouseholds() { return Number(this._getRaw('total_households') || 0); }
  set totalHouseholds(val) { this._setRaw('total_households', Number(val || 0)); }

  get organicKg() { return Number(this._getRaw('organic_kg') || 0); }
  set organicKg(val) { this._setRaw('organic_kg', Number(val || 0)); }

  get inorganicKg() { return Number(this._getRaw('inorganic_kg') || 0); }
  set inorganicKg(val) { this._setRaw('inorganic_kg', Number(val || 0)); }

  get residueKg() { return Number(this._getRaw('residue_kg') || 0); }
  set residueKg(val) { this._setRaw('residue_kg', Number(val || 0)); }

  get jelantahLiter() { return Number(this._getRaw('jelantah_liter') || 0); }
  set jelantahLiter(val) { this._setRaw('jelantah_liter', Number(val || 0)); }

  get notes() { return this._getRaw('notes'); }
  set notes(val) { this._setRaw('notes', String(val || '')); }

  get updatedAt() { return Number(this._getRaw('updated_at') || 0); }
  set updatedAt(val) { this._setRaw('updated_at', Number(val || Date.now())); }
}
