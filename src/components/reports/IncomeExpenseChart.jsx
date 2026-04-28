import { useMemo } from 'preact/hooks';
import { useChart } from './useChart.js';

export function IncomeExpenseChart({ monthData }) {
  const config = useMemo(() => ({
    type: 'bar',
    data: {
      labels: monthData.map(m => `${m.month + 1} ${m.year}`),
      datasets: [
        { label: 'Income', data: monthData.map(m => m.income), backgroundColor: '#000000' },
        { label: 'Expenditure', data: monthData.map(m => m.expenditure), backgroundColor: '#ff0000' },
        { label: 'Net savings', data: monthData.map(m => m.total), backgroundColor: '#9b9b9b', type: 'line', pointRadius: 3, borderColor: '#9b9b9b', fill: false }
      ]
    },
    options: { scales: { y: { beginAtZero: true, title: { display: true, text: 'Amount (€)' } } }, maintainAspectRatio: false, responsive: true }
  }), [monthData]);

  const canvasRef = useChart(config);
  return <div class="chart-container"><canvas ref={canvasRef} /></div>;
}
