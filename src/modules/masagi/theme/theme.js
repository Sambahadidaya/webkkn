/**
 * Lapis 2 — Module Theme khusus Modul MASAGI.
 * Menyediakan pasangan warna light & dark untuk grafik `react-chartjs-2` dan badge status.
 */
export const masagiTheme = {
  pilotingBadge: 'bg-[var(--primary-soft)] text-[var(--primary-soft-text)]',
  charts: {
    light: {
      sortingHouseholds: '#0f766e',
      sortingHouseholdsFill: 'rgba(15, 118, 110, 0.18)',
      organicKg: '#15803d',
      inorganicKg: '#1d4ed8',
      residueKg: '#b45309',
      grid: '#e2e8f0',
      ticks: '#475569',
    },
    dark: {
      sortingHouseholds: '#2dd4bf',
      sortingHouseholdsFill: 'rgba(45, 212, 191, 0.2)',
      organicKg: '#4ade80',
      inorganicKg: '#60a5fa',
      residueKg: '#fbbf24',
      grid: '#334155',
      ticks: '#94a3b8',
    },
  },
};
