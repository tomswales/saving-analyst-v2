import { useEffect, useState, useMemo } from 'preact/hooks';
import { getAll } from '../../db/transactions.js';
import { detectRecurring, summarizeRecurring } from '../../lib/recurring.js';
import { RecurringSummary } from './RecurringSummary.jsx';
import { RecurringList } from './RecurringList.jsx';
import { RecurringChart } from './RecurringChart.jsx';

export function RecurringPage() {
  const [allTransactions, setAllTransactions] = useState([]);

  useEffect(() => {
    getAll().then(setAllTransactions);
  }, []);

  const series = useMemo(() => detectRecurring(allTransactions), [allTransactions]);
  const summary = useMemo(() => summarizeRecurring(series), [series]);

  if (allTransactions.length === 0) {
    return (
      <div class="empty-state">
        <p>No transactions loaded. Import a CSV file on the Transactions page.</p>
      </div>
    );
  }

  if (series.length === 0) {
    return (
      <div class="empty-state">
        <p>No recurring patterns detected. At least 3 transactions with the same counterparty are needed.</p>
      </div>
    );
  }

  return (
    <div>
      <RecurringSummary summary={summary} />
      <RecurringChart series={series} />
      <RecurringList series={series} />
    </div>
  );
}
