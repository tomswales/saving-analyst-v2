import { numberLocale } from '../state/store.js';
import { setSetting } from '../db/settings.js';
import { formatNumber } from '../lib/dates.js';

const LOCALES = [
  { value: 'de-DE', label: 'German (1.234,56)' },
  { value: 'en-US', label: 'US / UK (1,234.56)' },
];

export function SettingsPage() {
  function handleLocaleChange(e) {
    numberLocale.value = e.target.value;
    setSetting('numberLocale', e.target.value);
  }

  return (
    <div>
      <div class="section-header">
        <h2>Settings</h2>
      </div>
      <div class="settings-panel">
        <div class="setting-field">
          <label>Number format</label>
          <select value={numberLocale.value} onChange={handleLocaleChange}>
            {LOCALES.map(l => (
              <option key={l.value} value={l.value}>{l.label}</option>
            ))}
          </select>
          <div style="margin-top:0.5rem;font-size:0.82rem;color:var(--color-text-secondary)">
            Preview: {formatNumber(1234.56)}
          </div>
        </div>
      </div>
    </div>
  );
}
