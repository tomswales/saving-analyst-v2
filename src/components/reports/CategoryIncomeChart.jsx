import { useMemo } from 'preact/hooks';
import { useChart } from './useChart.js';
import { getColors } from '../../lib/palette.js';

export function CategoryIncomeChart({ data }) {
  const config = useMemo(() => {
    if (data.datasets.length === 0) return null;
    const colors = getColors(data.datasets.length);
    return {
      type: 'bar',
      data: {
        labels: data.months,
        datasets: data.datasets.map((ds, i) => ({
          label: ds.category,
          data: ds.data,
          backgroundColor: colors[i % colors.length]
        }))
      },
      options: {
        scales: { x: { stacked: true }, y: { stacked: true, title: { display: true, text: 'Income (€)' } } },
        maintainAspectRatio: false, responsive: true
      }
    };
  }, [data]);

  const canvasRef = useChart(config);
  if (data.datasets.length === 0) return null;
  return <div class="chart-container double"><canvas ref={canvasRef} /></div>;
}
