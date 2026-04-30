import { useState } from 'preact/hooks';
import { formatDate, formatNumber } from '../../lib/dates.js';
import { deleteOne, toggleSaving } from '../../db/transactions.js';
import { CategoryEditor } from './CategoryEditor.jsx';

export function TransactionRow({ transaction: t, onReload }) {
  const [expanded, setExpanded] = useState(false);
  const isNegative = t.amount < 0;

  async function handleDelete() {
    await deleteOne(t.id);
    onReload();
  }

  async function handleSavingToggle(e) {
    e.stopPropagation();
    await toggleSaving(t.id, e.target.checked);
    onReload();
  }

  return (
    <div class={`transaction-row ${expanded ? 'expanded' : ''}`}>
      <div class="tx-summary" onClick={() => setExpanded(!expanded)}>
        <div class="tx-main">
          <span class="counterparty">{t.counterparty || t.transactionType}</span>
          <span class="tx-type">{t.transactionType}</span>
        </div>
        <div class="tx-right">
          <span class={`amount ${isNegative ? 'negative' : 'positive'}`}>
            {isNegative ? '' : '+'}{formatNumber(t.amount)} {t.currency}
          </span>
          <span class="date">{formatDate(t.bookingDate)}</span>
        </div>
        <svg class="expand-icon" viewBox="0 0 24 24"><path d="M7 10l5 5 5-5H7z"/></svg>
      </div>

      <div class="tx-inline-actions" onClick={e => e.stopPropagation()}>
        <CategoryEditor transaction={t} onReload={onReload} />
        {isNegative && (
          <label class={`saving-toggle ${t.isSaving ? 'active' : ''}`}>
            <input
              type="checkbox"
              checked={t.isSaving}
              onChange={handleSavingToggle}
            />
            Saving
          </label>
        )}
      </div>

      {expanded && (
        <div class="tx-details" onClick={e => e.stopPropagation()}>
          <div class="tx-details-grid">
            <div class="detail-item">
              <span class="detail-label">Counterparty</span>
              <span class="detail-value">{t.counterparty || '—'}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">IBAN</span>
              <span class="detail-value">{t.iban || '—'}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">Type</span>
              <span class="detail-value">{t.transactionType}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">Date</span>
              <span class="detail-value">{t.bookingDateStr || formatDate(t.bookingDate)}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">Amount</span>
              <span class={`detail-value ${isNegative ? 'negative' : 'positive'}`}>{formatNumber(t.amount)} {t.currency}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">Reference</span>
              <span class="detail-value detail-mono">{t.referenceString}</span>
            </div>
          </div>
          <div class="tx-actions">
            <button class="delete-btn" onClick={handleDelete} title="Delete transaction">
              <svg viewBox="0 0 24 24"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>
              <span>Delete</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
