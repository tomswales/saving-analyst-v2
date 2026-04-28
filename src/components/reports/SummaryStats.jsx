export function SummaryStats({ summary }) {
  const totalNum = parseFloat(summary.totalSaving);
  const avgNum = parseFloat(summary.averageSaving);

  return (
    <div class="stats-grid">
      <div class={`stat-box ${totalNum >= 0 ? 'positive' : 'negative'}`}>
        <div class="stat-value">{summary.totalSaving} EUR</div>
        <div class="stat-label">Total Saved</div>
      </div>
      <div class={`stat-box ${avgNum >= 0 ? 'positive' : 'negative'}`}>
        <div class="stat-value">{summary.averageSaving} EUR</div>
        <div class="stat-label">Avg. Monthly Saving</div>
      </div>
      <div class="stat-box">
        <div class="stat-value">{summary.percentSaved}%</div>
        <div class="stat-label">Toward Goal</div>
      </div>
    </div>
  );
}
