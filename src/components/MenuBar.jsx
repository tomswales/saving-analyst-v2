import { route } from '../state/store.js';

export function MenuBar() {
  return (
    <header class="header">
      <span class="header-title">Saving Analyst</span>
      <nav class="nav">
        <button
          class={`nav-item ${route.value === 'transactions' ? 'active' : ''}`}
          onClick={() => route.value = 'transactions'}
        >
          <svg viewBox="0 0 24 24"><path d="M3 4h18v2H3V4zm0 7h18v2H3v-2zm0 7h18v2H3v-2z"/></svg>
          Transactions
        </button>
        <button
          class={`nav-item ${route.value === 'reports' ? 'active' : ''}`}
          onClick={() => route.value = 'reports'}
        >
          <svg viewBox="0 0 24 24"><path d="M5 9.2h3V19H5V9.2zM10.6 5h2.8v14h-2.8V5zm5.6 8H19v6h-2.8v-6z"/></svg>
          Reports
        </button>
      </nav>
    </header>
  );
}
