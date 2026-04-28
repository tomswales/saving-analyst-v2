import { filters } from '../../state/store.js';

export function SortMenu() {
  const sortBy = filters.value.sortBy;
  const isDate = sortBy === 'date_desc' || sortBy === 'date_asc';
  const isAmt = sortBy === 'amt_desc' || sortBy === 'amt_asc';

  function toggleDate() {
    if (isDate) {
      filters.value = { ...filters.value, sortBy: sortBy === 'date_desc' ? 'date_asc' : 'date_desc' };
    } else {
      filters.value = { ...filters.value, sortBy: 'date_desc' };
    }
  }

  function toggleAmount() {
    if (isAmt) {
      filters.value = { ...filters.value, sortBy: sortBy === 'amt_desc' ? 'amt_asc' : 'amt_desc' };
    } else {
      filters.value = { ...filters.value, sortBy: 'amt_desc' };
    }
  }

  return (
    <div class="sort-menu">
      <button class={`sort-item ${isDate ? 'active' : ''}`} onClick={toggleDate}>
        <svg viewBox="0 0 24 24"><path d="M19 4h-1V2h-2v2H8V2H6v2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10z"/></svg>
        Date
        {isDate && (
          <svg viewBox="0 0 24 24">
            {sortBy === 'date_asc'
              ? <path d="M7 14l5-5 5 5H7z"/>
              : <path d="M7 10l5 5 5-5H7z"/>
            }
          </svg>
        )}
      </button>
      <button class={`sort-item ${isAmt ? 'active' : ''}`} onClick={toggleAmount}>
        <svg viewBox="0 0 24 24"><path d="M3 18h6v-2H3v2zM3 6v2h18V6H3zm0 7h12v-2H3v2z"/></svg>
        Amount
        {isAmt && (
          <svg viewBox="0 0 24 24">
            {sortBy === 'amt_asc'
              ? <path d="M7 14l5-5 5 5H7z"/>
              : <path d="M7 10l5 5 5-5H7z"/>
            }
          </svg>
        )}
      </button>
    </div>
  );
}
