import { useState } from 'preact/hooks';
import { formatDate, formatNumber, formatEUR } from '../../lib/dates.js';

export function RecurringRow({ series: s }) {
  const [expanded, setExpanded] = useState(false);
  const isNegative = s.currentAmount < 0;
  const monthly = s.currentAmount * (s.perYear / 12);

  return (
    <div class={`transaction-row ${expanded ? 'expanded' : ''}`}>
      <div class="tx-summary" onClick={() => setExpanded(!expanded)}>
        <span class={`status-dot ${s.isActive ? 'active' : 'stopped'}`} />
        <div class="tx-main">
          <span class="counterparty">{s.counterparty}</span>
          <span class="tx-type">
            <span class="frequency-badge">{s.frequency}</span>
            {s.category !== 'Undefined' && (
              <span class="category-label" style="margin-left:0.4rem;font-size:0.72rem">{s.category}</span>
            )}
          </span>
        </div>
        <div class="tx-right">
          <span class={`amount ${isNegative ? 'negative' : 'positive'}`}>
            {isNegative ? '' : '+'}{formatNumber(monthly)} EUR/mo
          </span>
          <span class="date">{s.isConfirmed ? 'Confirmed' : 'Detected'}</span>
        </div>
        <svg class="expand-icon" viewBox="0 0 24 24"><path d="M7 10l5 5 5-5H7z"/></svg>
      </div>

      {expanded && (
        <div class="tx-details" onClick={e => e.stopPropagation()}>
          <div class="tx-details-grid">
            <div class="detail-item">
              <span class="detail-label">First Seen</span>
              <span class="detail-value">{formatDate(s.firstSeen)}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">Last Seen</span>
              <span class="detail-value">{formatDate(s.lastSeen)}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">Occurrences</span>
              <span class="detail-value">{s.count}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">Amount Range</span>
              <span class={`detail-value ${isNegative ? 'negative' : 'positive'}`}>
                {formatNumber(s.minAmount)} to {formatNumber(s.maxAmount)} EUR
              </span>
            </div>
            <div class="detail-item">
              <span class="detail-label">Variation</span>
              <span class="detail-value">{s.variation}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">Type</span>
              <span class="detail-value">{s.isConfirmed ? 'Standing order (Dauerauftrag)' : 'Auto-detected'}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">IBAN</span>
              <span class="detail-value detail-mono">{s.iban || '\u2014'}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">Interval</span>
              <span class="detail-value">~{Math.round(s.medianIntervalDays)} days</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">Status</span>
              <span class="detail-value">{s.isActive ? 'Active' : 'Stopped'}</span>
            </div>
          </div>

          <h4 style="font-size:0.82rem;font-weight:600;margin-bottom:0.5rem">Last {s.lastTransactions.length} Transactions</h4>
          <div class="recurring-mini-list">
            {s.lastTransactions.map(t => (
              <div class="recurring-mini-row" key={t.id}>
                <span class="mini-date">{formatDate(t.bookingDate)}</span>
                <span class={`mini-amount ${t.amount < 0 ? 'negative' : 'positive'}`}>
                  {t.amount < 0 ? '' : '+'}{formatNumber(t.amount)} {t.currency}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
