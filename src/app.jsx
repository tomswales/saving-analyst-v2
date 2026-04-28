import { useEffect } from 'preact/hooks';
import { route, initStore } from './state/store.js';
import { MenuBar } from './components/MenuBar.jsx';
import { TransactionsPage } from './components/transactions/TransactionsPage.jsx';
import { ReportsPage } from './components/reports/ReportsPage.jsx';

export function App() {
  useEffect(() => { initStore(); }, []);

  return (
    <div>
      <MenuBar />
      <main class="content">
        {route.value === 'transactions' ? <TransactionsPage /> : <ReportsPage />}
      </main>
    </div>
  );
}
