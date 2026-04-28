import { useRef, useState } from 'preact/hooks';
import { filters, totalTransactionCount, categoryList, refreshCategoryList, currentBalance, otherSavingsBalance, savingGoal, interestRate } from '../../state/store.js';
import { parseSparkasseCSV } from '../../lib/csv-parser.js';
import { mergeCSV, clear, getAll, markCategoryAsSaving } from '../../db/transactions.js';
import { exportMappings, importMappings } from '../../lib/mapping-io.js';
import { TransactionClassifier } from '../../lib/classifier.js';
import { setSetting } from '../../db/settings.js';

export function TransactionControls({ onReload }) {
  const csvInputRef = useRef(null);
  const mappingInputRef = useRef(null);
  const [confirmSaving, setConfirmSaving] = useState(false);
  const [importResult, setImportResult] = useState(null);
  const [clashes, setClashes] = useState([]);

  const categories = categoryList.value;
  const f = filters.value;

  async function handleCSVImport(e) {
    const file = e.target.files[0];
    if (!file) return;
    const text = await file.text();
    const records = parseSparkasseCSV(text);
    const result = await mergeCSV(records);
    await refreshCategoryList();
    filters.value = { ...filters.value, displayLimit: 50 };
    if (csvInputRef.current) csvInputRef.current.value = '';

    setImportResult({ added: result.added, skipped: result.skipped });
    if (result.clashes.length > 0) {
      setClashes(result.clashes);
    }

    onReload();
  }

  async function handleClear() {
    await clear();
    await refreshCategoryList();
    filters.value = { ...filters.value, displayLimit: 50, category: '', showUncategorized: false, transactionType: '', savingsOnly: false };
    currentBalance.value = 0;
    otherSavingsBalance.value = 0;
    savingGoal.value = 0;
    interestRate.value = 0;
    setImportResult(null);
    setClashes([]);
    onReload();
  }

  async function handleExport() {
    const all = await getAll();
    exportMappings(all);
  }

  async function handleMappingImport(e) {
    const file = e.target.files[0];
    if (!file) return;
    await importMappings(file);
    const all = await getAll();
    const clf = new TransactionClassifier();
    clf.train(all);
    await setSetting('classifierCache', clf.toJSON());
    await refreshCategoryList();
    if (mappingInputRef.current) mappingInputRef.current.value = '';
    filters.value = { ...filters.value, displayLimit: 50 };
    onReload();
  }

  async function handleMarkAllSaving() {
    await markCategoryAsSaving(f.category);
    setConfirmSaving(false);
    onReload();
  }

  function formatAmount(amount) {
    return amount.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' EUR';
  }

  // Hidden file input shared across both views
  const csvInput = (
    <input
      ref={csvInputRef}
      type="file"
      accept=".csv"
      onChange={handleCSVImport}
      style="display:none"
    />
  );

  const resultBanner = importResult && (
    <div class="import-result-banner">
      Added {importResult.added} new transaction{importResult.added !== 1 ? 's' : ''}, skipped {importResult.skipped} duplicate{importResult.skipped !== 1 ? 's' : ''}
      {clashes.length > 0 && `, ${clashes.length} clash${clashes.length !== 1 ? 'es' : ''} need review`}
      <button class="btn btn-small" onClick={() => setImportResult(null)} style="margin-left: 0.75rem">Dismiss</button>
    </div>
  );

  const clashModal = clashes.length > 0 && (
    <div class="modal-overlay" onClick={() => setClashes([])}>
      <div class="modal modal-wide" onClick={e => e.stopPropagation()}>
        <h3>{clashes.length} transaction{clashes.length !== 1 ? 's' : ''} could not be automatically deduplicated</h3>
        <p>These have identical details to existing transactions and were not imported.</p>
        <div class="clash-list">
          {clashes.map((c, i) => (
            <div key={i} class="clash-item">
              <span class="clash-date">{c.bookingDateStr}</span>
              <span class="clash-counterparty">{c.counterparty || c.transactionType}</span>
              <span class={`clash-amount ${c.amount >= 0 ? 'positive' : 'negative'}`}>
                {formatAmount(c.amount)}
              </span>
              {c.purpose && <span class="clash-purpose">{c.purpose}</span>}
            </div>
          ))}
        </div>
        <div class="modal-actions">
          <button class="btn btn-primary" onClick={() => setClashes([])}>Dismiss</button>
        </div>
      </div>
    </div>
  );

  if (totalTransactionCount.value === 0) {
    return (
      <div>
        <div class="import-area">
          <svg class="import-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <h2>Import your transactions</h2>
          <p>Upload a Sparkasse CSV file to get started</p>
          {csvInput}
          <button class="btn btn-primary" onClick={() => csvInputRef.current?.click()}>
            Import CSV
          </button>
        </div>
        {resultBanner}
        {clashModal}
      </div>
    );
  }

  return (
    <div class="controls-panel">
      <div class="controls-grid">
        <div class="button-group">
          {csvInput}
          <button class="btn btn-primary" onClick={() => csvInputRef.current?.click()}>
            Import CSV
          </button>
          <button class="btn" onClick={handleExport}>Export categories</button>
          <input
            ref={mappingInputRef}
            type="file"
            accept=".json"
            onChange={handleMappingImport}
            style="display:none"
          />
          <button class="btn" onClick={() => mappingInputRef.current?.click()}>
            Import categories
          </button>
          <button class="btn btn-danger" onClick={handleClear}>Clear all</button>
        </div>
        <div class="filter-form">
          <label>
            <input
              type="checkbox"
              checked={f.showUncategorized}
              onChange={e => filters.value = { ...f, showUncategorized: e.target.checked, category: '', displayLimit: 50 }}
            />
            Uncategorised only
          </label>

          {!f.showUncategorized && categories.length > 0 && (
            <select
              value={f.category}
              onChange={e => filters.value = { ...f, category: e.target.value, displayLimit: 50 }}
            >
              <option value="">All categories</option>
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          )}

          <select
            value={f.transactionType}
            onChange={e => filters.value = { ...f, transactionType: e.target.value, displayLimit: 50 }}
          >
            <option value="">All types</option>
            <option value="expenditure">Expenditure</option>
            <option value="income">Income</option>
          </select>

          <label>
            <input
              type="checkbox"
              checked={f.savingsOnly}
              onChange={e => filters.value = { ...f, savingsOnly: e.target.checked, displayLimit: 50 }}
            />
            Savings only
          </label>

          {f.category && (
            <button class="btn btn-small" onClick={() => setConfirmSaving(true)}>
              Mark all as savings
            </button>
          )}
        </div>
      </div>

      {resultBanner}

      {confirmSaving && (
        <div class="modal-overlay" onClick={() => setConfirmSaving(false)}>
          <div class="modal" onClick={e => e.stopPropagation()}>
            <h3>Mark all as savings transfers?</h3>
            <p>
              This will mark all negative-amount transactions in <strong>{f.category}</strong> as savings transfers.
              They will be excluded from expenditure totals.
            </p>
            <div class="modal-actions">
              <button class="btn" onClick={() => setConfirmSaving(false)}>Cancel</button>
              <button class="btn btn-primary" onClick={handleMarkAllSaving}>Confirm</button>
            </div>
          </div>
        </div>
      )}

      {clashModal}
    </div>
  );
}
