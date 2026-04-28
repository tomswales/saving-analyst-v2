import { useMemo } from 'preact/hooks';
import { useChart } from './useChart.js';

export function CumulativeSavingsChart({ data }) {
  const config = useMemo(() => {
    if (data.length === 0) return null;

    const monthlyDeltas = data.map((m, i) =>
      i === 0 ? m.savedTotal : m.savedTotal - data[i - 1].savedTotal
    );

    // Split into 3 equal segments and compute average rate per segment
    const n = data.length;
    const segments = Math.min(5, n);
    const segSize = Math.ceil(n / segments);
    const rateData = new Array(n);
    for (let s = 0; s < segments; s++) {
      const start = s * segSize;
      const end = Math.min(start + segSize, n);
      let sum = 0;
      for (let i = start; i < end; i++) sum += monthlyDeltas[i];
      const avg = Math.round(sum / (end - start));
      for (let i = start; i < end; i++) rateData[i] = avg;
    }

    return {
      type: 'bar',
      data: {
        labels: data.map(m => `${m.month + 1} ${m.year}`),
        datasets: [
          {
            label: 'Avg. savings rate',
            data: rateData,
            borderColor: '#38a2ff',
            backgroundColor: 'rgba(56, 162, 255, 0.08)',
            type: 'line',
            stepped: true,
            pointRadius: 0,
            borderWidth: 2,
            borderDash: [6, 3],
            fill: true,
            yAxisID: 'y1',
            order: 2
          },
          {
            label: 'Cumulative savings',
            data: data.map(m => m.savedTotal),
            backgroundColor: '#9b9b9b',
            borderColor: '#9b9b9b',
            type: 'line',
            pointRadius: 3,
            fill: false,
            yAxisID: 'y',
            order: 1
          }
        ]
      },
      options: {
        scales: {
          y: { beginAtZero: true, position: 'left', title: { display: true, text: 'Cumulative Savings (€)' } },
          y1: { beginAtZero: true, position: 'right', grid: { drawOnChartArea: false }, title: { display: true, text: 'Avg. Rate (€/mo)' } }
        },
        maintainAspectRatio: false,
        responsive: true
      }
    };
  }, [data]);

  const canvasRef = useChart(config);
  if (data.length === 0) return null;
  return <div class="chart-container"><canvas ref={canvasRef} /></div>;
}
