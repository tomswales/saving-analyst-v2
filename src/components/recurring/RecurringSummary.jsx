import { formatEUR } from '../../lib/dates.js';

export function RecurringSummary({ summary }) {
  return (
    <div class="stats-grid stats-grid-4">
      <div class="stat-box negative">
        <div class="stat-value">{formatEUR(summary.monthlyExpenditure)}</div>
        <div class="stat-label">Monthly Recurring Expenditure</div>
      </div>
      <div class="stat-box positive">
        <div class="stat-value">{formatEUR(summary.monthlyIncome)}</div>
        <div class="stat-label">Monthly Recurring Income</div>
      </div>
      <div class={`stat-box ${summary.monthlyNet >= 0 ? 'positive' : 'negative'}`}>
        <div class="stat-value">{formatEUR(summary.monthlyNet)}</div>
        <div class="stat-label">Monthly Net Recurring</div>
      </div>
      <div class="stat-box">
        <div class="stat-value">{summary.activeCount} / {summary.activeCount + summary.stoppedCount}</div>
        <div class="stat-label">Active / Total Series</div>
      </div>
    </div>
  );
}
