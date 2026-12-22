'use client';

import { useMemo } from 'react';
import { useTheme } from 'next-themes';
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from 'chart.js';
import { Bar, Line } from 'react-chartjs-2';
import { Card, CardBody, CardHeader } from '@/ui/Card';
import { masagiTheme } from '@/modules/masagi/theme/theme';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Tooltip,
  Legend,
  Filler
);

export function ComparisonCharts({ monthlyMetrics = [] }) {
  const { resolvedTheme } = useTheme();
  const palette = resolvedTheme === 'dark' ? masagiTheme.charts.dark : masagiTheme.charts.light;

  const aggregated = useMemo(() => {
    const byMonth = new Map();
    for (const row of monthlyMetrics) {
      const label = String(row.period_month || '').slice(0, 7);
      if (!label) continue;
      const prev = byMonth.get(label) || {
        sorting: 0,
        organic: 0,
        inorganic: 0,
        residue: 0,
      };
      prev.sorting += Number(row.sorting_households || 0);
      prev.organic += Number(row.organic_kg || 0);
      prev.inorganic += Number(row.inorganic_kg || 0);
      prev.residue += Number(row.residue_kg || 0);
      byMonth.set(label, prev);
    }
    const labels = Array.from(byMonth.keys()).sort();
    return {
      labels,
      sorting: labels.map((l) => byMonth.get(l).sorting),
      organic: labels.map((l) => byMonth.get(l).organic),
      inorganic: labels.map((l) => byMonth.get(l).inorganic),
      residue: labels.map((l) => byMonth.get(l).residue),
    };
  }, [monthlyMetrics]);

  const commonOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { labels: { color: palette.ticks, boxWidth: 12 } },
    },
    scales: {
      x: { ticks: { color: palette.ticks }, grid: { color: palette.grid } },
      y: { ticks: { color: palette.ticks }, grid: { color: palette.grid } },
    },
  };

  if (aggregated.labels.length === 0) {
    return (
      <Card>
        <CardBody className="py-10 text-center text-sm text-[var(--muted)]">
          Belum ada data metrik bulanan untuk ditampilkan pada grafik perkembangan.
        </CardBody>
      </Card>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <h3 className="text-sm font-semibold text-[var(--text)]">
            Perkembangan Rumah Memilah (Semua RW)
          </h3>
        </CardHeader>
        <CardBody className="h-72">
          <Line
            options={commonOptions}
            data={{
              labels: aggregated.labels,
              datasets: [
                {
                  label: 'Rumah Memilah',
                  data: aggregated.sorting,
                  borderColor: palette.sortingHouseholds,
                  backgroundColor: palette.sortingHouseholdsFill,
                  fill: true,
                  tension: 0.3,
                },
              ],
            }}
          />
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <h3 className="text-sm font-semibold text-[var(--text)]">
            Komposisi Sampah Bulanan (kg)
          </h3>
        </CardHeader>
        <CardBody className="h-72">
          <Bar
            options={commonOptions}
            data={{
              labels: aggregated.labels,
              datasets: [
                { label: 'Organik (kg)', data: aggregated.organic, backgroundColor: palette.organicKg },
                { label: 'Anorganik (kg)', data: aggregated.inorganic, backgroundColor: palette.inorganicKg },
                { label: 'Residu (kg)', data: aggregated.residue, backgroundColor: palette.residueKg },
              ],
            }}
          />
        </CardBody>
      </Card>
    </div>
  );
}
