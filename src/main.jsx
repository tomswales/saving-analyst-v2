import './styles/main.css';
import { render } from 'preact';
import { effect } from '@preact/signals';
import { Chart } from 'chart.js/auto';
import { formatNumber } from './lib/dates.js';
import { numberLocale } from './state/store.js';
import { App } from './app.jsx';

effect(() => {
  Chart.defaults.locale = numberLocale.value;
});
Chart.defaults.plugins.tooltip.callbacks.label = function(ctx) {
  const label = ctx.dataset.label || ctx.label || '';
  const raw = ctx.parsed.y ?? ctx.parsed.x ?? ctx.parsed;
  if (typeof raw !== 'number' || isNaN(raw)) return label;
  return `${label}: ${formatNumber(raw)}`;
};

render(<App />, document.getElementById('app'));
