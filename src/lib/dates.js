export function parseSparkasseDate(str) {
  const [day, month, year] = str.split('.');
  const y = parseInt(year, 10);
  const fullYear = y < 50 ? 2000 + y : 1900 + y;
  return Date.UTC(fullYear, parseInt(month, 10) - 1, parseInt(day, 10));
}

const monthYearFmt = new Intl.DateTimeFormat('en', { month: 'short', year: 'numeric', timeZone: 'UTC' });
const dateFmt = new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

export function formatMonthYear(timestamp) {
  return monthYearFmt.format(new Date(timestamp));
}

export function formatDate(timestamp) {
  return dateFmt.format(new Date(timestamp));
}

import { numberLocale } from '../state/store.js';

function getNumberFmt() {
  return new Intl.NumberFormat(numberLocale.value, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function formatEUR(amount) {
  return getNumberFmt().format(amount) + ' EUR';
}

export function formatNumber(amount) {
  return getNumberFmt().format(amount);
}
