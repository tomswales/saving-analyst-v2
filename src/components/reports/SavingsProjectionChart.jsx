import { useMemo } from 'preact/hooks';
import { useChart } from './useChart.js';

export function SavingsProjectionChart({ data, savingGoal, interestRate }) {
  const config = useMemo(() => {
    if (!savingGoal || data.length === 0) return null;
    return {
      type: 'bar',
      data: {
        labels: data.map(d => `Year ${d.year}`),
        datasets: [
          {
            label: 'Projected savings',
            data: data.map(d => d.balance),
            type: 'line', borderColor: '#000000', backgroundColor: '#000000',
            pointRadius: 3, fill: false, tension: 0
          },
          {
            label: `With ${interestRate}% interest`,
            data: data.map(d => d.balanceWithInterest),
            type: 'line', borderColor: '#D3D3D3', backgroundColor: '#D3D3D3',
            pointRadius: 3, fill: false, tension: 0
          },
          {
            label: 'Savings goal',
            data: data.map(() => savingGoal),
            type: 'line', borderColor: '#ff0000', backgroundColor: '#ff0000',
            pointRadius: 0, fill: false
          }
        ]
      },
      options: {
        scales: { y: { beginAtZero: true, max: Math.round(savingGoal * 1.1), title: { display: true, text: 'Balance (€)' } } },
        maintainAspectRatio: false, responsive: true, animation: false
      }
    };
  }, [data, savingGoal, interestRate]);

  const canvasRef = useChart(config);

  if (!savingGoal) {
    return <p>You need to provide a saving goal.</p>;
  }

  return <div class="chart-container"><canvas ref={canvasRef} /></div>;
}
