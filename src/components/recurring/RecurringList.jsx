import { useState } from 'preact/hooks';
import { RecurringRow } from './RecurringRow.jsx';

const FILTERS = ['All', 'Active', 'Stopped'];

export function RecurringList({ series }) {
  const [filter, setFilter] = useState('All');

  const filtered = series.filter(s => {
    if (filter === 'Active') return s.isActive;
    if (filter === 'Stopped') return !s.isActive;
    return true;
  });

  return (
    <div>
      <div class="sort-menu">
        {FILTERS.map(f => (
          <button
            key={f}
            class={`sort-item ${filter === f ? 'active' : ''}`}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>

      <div class="transaction-count">{filtered.length} recurring series</div>

      {filtered.map(s => (
        <RecurringRow key={s.referenceString} series={s} />
      ))}

      {filtered.length === 0 && (
        <div class="empty-state">
          <p>No {filter.toLowerCase()} recurring series found.</p>
        </div>
      )}
    </div>
  );
}
