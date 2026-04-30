import { useEffect } from 'preact/hooks';
import { route, initStore } from './state/store.js';
import { MenuBar } from './components/MenuBar.jsx';
import { TransactionsPage } from './components/transactions/TransactionsPage.jsx';
import { ReportsPage } from './components/reports/ReportsPage.jsx';
import { RecurringPage } from './components/recurring/RecurringPage.jsx';
import { SettingsPage } from './components/SettingsPage.jsx';

function CurrentPage() {
  if (route.value === 'transactions') return <TransactionsPage />;
  if (route.value === 'recurring') return <RecurringPage />;
  if (route.value === 'settings') return <SettingsPage />;
  return <ReportsPage />;
}

export function App() {
  useEffect(() => { initStore(); }, []);

  return (
    <div>
      <MenuBar />
      <main class="content">
        <CurrentPage />
      </main>
    </div>
  );
}
