import { transactions, filters, totalTransactionCount } from '../../state/store.js';
import { TransactionRow } from './TransactionRow.jsx';

export function TransactionList({ onReload }) {
  const items = transactions.value;
  const total = totalTransactionCount.value;
  const displayLimit = filters.value.displayLimit;

  function showMore() {
    filters.value = { ...filters.value, displayLimit: displayLimit + 50 };
  }

  return (
    <div>
      <div class="transaction-count">
        Displaying {items.length} of {total} total transactions
      </div>
      {items.map(t => (
        <TransactionRow key={t.id} transaction={t} onReload={onReload} />
      ))}
      {items.length >= displayLimit && items.length < total && (
        <div class="show-more">
          <button class="btn" onClick={showMore}>Show more</button>
        </div>
      )}
    </div>
  );
}
