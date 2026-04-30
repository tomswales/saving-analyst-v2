import { formatEUR, formatNumber } from '../../lib/dates.js';

export function SummaryStats({ summary }) {
  return (
    <div class="stats-grid">
      <div class={`stat-box ${summary.totalSaving >= 0 ? 'positive' : 'negative'}`}>
        <div class="stat-value">{formatEUR(summary.totalSaving)}</div>
        <div class="stat-label">Total Saved</div>
      </div>
      <div class={`stat-box ${summary.averageSaving >= 0 ? 'positive' : 'negative'}`}>
        <div class="stat-value">{formatEUR(summary.averageSaving)}</div>
        <div class="stat-label">Avg. Monthly Saving</div>
      </div>
      <div class="stat-box">
        <div class="stat-value">{formatNumber(summary.percentSaved)}%</div>
        <div class="stat-label">Toward Goal</div>
      </div>
    </div>
  );
}
