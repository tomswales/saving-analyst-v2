import { useEffect, useCallback } from 'preact/hooks';
import { transactions, filters, totalTransactionCount } from '../../state/store.js';
import { getPage, count } from '../../db/transactions.js';
import { TransactionControls } from './TransactionControls.jsx';
import { TransactionList } from './TransactionList.jsx';
import { SortMenu } from './SortMenu.jsx';

export function TransactionsPage() {
  const loadTransactions = useCallback(async () => {
    const f = filters.value;
    const results = await getPage(f, f.displayLimit);
    transactions.value = results;
    totalTransactionCount.value = await count();
  }, []);

  useEffect(() => {
    loadTransactions();
  }, [filters.value]);

  return (
    <div>
      <TransactionControls onReload={loadTransactions} />
      {totalTransactionCount.value > 0 && (
        <>
          <SortMenu />
          <TransactionList onReload={loadTransactions} />
        </>
      )}
    </div>
  );
}
