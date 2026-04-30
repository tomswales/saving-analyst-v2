import { useMemo } from 'preact/hooks';
import { useChart } from '../reports/useChart.js';
import { getColors } from '../../lib/palette.js';
import { formatNumber } from '../../lib/dates.js';

export function RecurringChart({ series }) {
  const activeSeries = useMemo(() =>
    series
      .filter(s => s.isActive)
      .map(s => ({
        label: s.counterparty,
        monthly: Math.abs(s.currentAmount * (s.perYear / 12)),
        isNegative: s.currentAmount < 0,
      }))
      .sort((a, b) => b.monthly - a.monthly)
      .slice(0, 20),
    [series]
  );

  const config = useMemo(() => {
    if (!activeSeries.length) return null;
    const colors = getColors(activeSeries.length);
    return {
      type: 'bar',
      data: {
        labels: activeSeries.map(s => s.label),
        datasets: [{
          label: 'Monthly Cost (EUR)',
          data: activeSeries.map(s => s.monthly),
          backgroundColor: activeSeries.map((s, i) =>
            s.isNegative ? 'rgba(239, 68, 68, 0.7)' : 'rgba(16, 185, 129, 0.7)'
          ),
          borderColor: activeSeries.map(s =>
            s.isNegative ? '#ef4444' : '#10b981'
          ),
          borderWidth: 1,
        }]
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: ctx => `${formatNumber(ctx.parsed.x)} EUR/month`
            }
          }
        },
        scales: {
          x: {
            title: { display: true, text: 'EUR / month' },
            beginAtZero: true,
          },
          y: {
            ticks: { font: { size: 11 } }
          }
        }
      }
    };
  }, [activeSeries]);

  const canvasRef = useChart(config);

  if (!activeSeries.length) return null;

  const height = Math.max(300, activeSeries.length * 32 + 60);

  return (
    <div class="chart-section">
      <h3>Active Recurring Series by Monthly Cost</h3>
      <div class="chart-container" style={{ minHeight: `${height}px` }}>
        <canvas ref={canvasRef} />
      </div>
    </div>
  );
}
