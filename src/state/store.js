import { signal } from '@preact/signals';
import { getAllSettings } from '../db/settings.js';
import { count, getAll } from '../db/transactions.js';

export const route = signal('transactions');

export const filters = signal({
  displayLimit: 50,
  showUncategorized: false,
  category: '',
  transactionType: '',
  savingsOnly: false,
  sortBy: 'date_desc'
});

export const currentBalance = signal(0);
export const otherSavingsBalance = signal(0);
export const savingGoal = signal(0);
export const interestRate = signal(0);

export const transactions = signal([]);
export const totalTransactionCount = signal(0);
export const categoryList = signal([]);
export const numberLocale = signal('de-DE');

export async function initStore() {
  const settings = await getAllSettings();
  currentBalance.value = settings.currentBalance ?? 0;
  otherSavingsBalance.value = settings.otherSavingsBalance ?? 0;
  savingGoal.value = settings.savingGoal ?? 0;
  interestRate.value = settings.interestRate ?? 0;
  numberLocale.value = settings.numberLocale ?? 'de-DE';
  totalTransactionCount.value = await count();
  await refreshCategoryList();
}

export async function refreshCategoryList() {
  const all = await getAll();
  const cats = new Set();
  for (const t of all) {
    if (t.category !== 'Undefined') cats.add(t.category);
  }
  categoryList.value = Array.from(cats).sort();
}
