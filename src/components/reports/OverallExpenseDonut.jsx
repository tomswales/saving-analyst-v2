import { useMemo } from 'preact/hooks';
import { useChart } from './useChart.js';
import { getColors } from '../../lib/palette.js';

export function OverallExpenseDonut({ data }) {
  const config = useMemo(() => {
    if (data.length === 0) return null;
    const colors = getColors(data.length);
    return {
      type: 'doughnut',
      data: {
        labels: data.map(d => d[0]),
        datasets: [{ label: 'Overall expenditure', data: data.map(d => d[1]), backgroundColor: colors }]
      },
      options: { maintainAspectRatio: false, responsive: true }
    };
  }, [data]);

  const canvasRef = useChart(config);
  if (data.length === 0) return null;
  return <div class="chart-container"><canvas ref={canvasRef} /></div>;
}
