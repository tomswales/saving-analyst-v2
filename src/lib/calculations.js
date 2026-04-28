import { linearRegression } from './regression.js';

export function round(value, decimals) {
  return Number(Math.round(value + 'e' + decimals) + 'e-' + decimals);
}

export function calculateMonthlyBreakdown(transactions) {
  const months = {};
  for (const t of transactions) {
    const d = new Date(t.bookingDate);
    const key = `${d.getUTCFullYear()}-${d.getUTCMonth()}`;
    if (!months[key]) {
      months[key] = {
        year: d.getUTCFullYear(),
        month: d.getUTCMonth(),
        income: 0,
        expenditure: 0,
        total: 0,
        transferred: 0,
        transactions: []
      };
    }
    const m = months[key];
    m.transactions.push(t);
    if (t.isSaving) {
      m.transferred = round(m.transferred + (0 - t.amount), 2);
    } else if (t.amount >= 0) {
      m.income = round(m.income + t.amount, 2);
      m.total = round(m.total + t.amount, 2);
    } else {
      m.expenditure = round(m.expenditure + t.amount, 2);
      m.total = round(m.total + t.amount, 2);
    }
  }
  return Object.values(months).sort((a, b) => a.year - b.year || a.month - b.month);
}

export function summarize(monthData, currentSavings, savingGoal) {
  if (monthData.length === 0) {
    return { totalSaving: '0.00', averageSaving: '0.00', percentSaved: '0.0', totalTransferred: 0 };
  }
  let totalSaving = 0;
  let totalTransferred = 0;
  for (const m of monthData) {
    totalSaving += m.total;
    totalTransferred += m.transferred;
  }
  const averageSaving = totalSaving / monthData.length;
  const percentSaved = (savingGoal && currentSavings)
    ? ((currentSavings + totalTransferred) / savingGoal) * 100
    : 0;
  return {
    totalSaving: totalSaving.toFixed(2),
    averageSaving: averageSaving.toFixed(2),
    percentSaved: percentSaved.toFixed(1),
    totalTransferred
  };
}

export function calculateCumulativeSavings(monthData, currentSavings) {
  if (monthData.length === 0) return [];
  let totalCumulativeSavings = 0;
  let totalTransferred = 0;
  for (const m of monthData) {
    totalCumulativeSavings += m.total;
    totalTransferred += m.transferred;
  }
  const startingBalance = currentSavings - totalCumulativeSavings + totalTransferred;

  const result = [];
  let savedTotal = 0;
  for (let i = 0; i < monthData.length; i++) {
    const m = monthData[i];
    if (i === 0) {
      savedTotal = m.total + startingBalance;
    } else {
      savedTotal = savedTotal + m.total;
    }
    result.push({ year: m.year, month: m.month, savedTotal });
  }
  return result;
}

export function generateSavingsProjection(monthData, currentBalance, savingGoal, interestRate) {
  if (monthData.length === 0 || !savingGoal) return [];

  // Build cumulative sums for regression
  const cumSums = [0];
  for (let i = 0; i < monthData.length; i++) {
    cumSums.push(cumSums[i] + monthData[i].total);
  }
  const points = cumSums.map((y, x) => [x, y]);
  const { slope } = linearRegression(points);
  const annualSavingRate = slope * 12;

  // Total transferred for starting balance
  let totalTransferred = 0;
  for (const m of monthData) totalTransferred += m.transferred;
  let balance = currentBalance + totalTransferred;
  let balanceWithInterest = balance;

  const result = [{ year: 0, balance, balanceWithInterest }];
  for (let year = 1; year <= 50; year++) {
    balance = balance + annualSavingRate;
    balanceWithInterest = Math.round(balanceWithInterest + (balanceWithInterest * interestRate / 100) + annualSavingRate);
    result.push({ year, balance, balanceWithInterest });
    if (balance > savingGoal && balanceWithInterest > savingGoal) break;
  }
  return result;
}

export function calculateCategoryTotals(transactions, categories, type) {
  const totals = new Map(categories.map(c => [c, 0]));
  for (const t of transactions) {
    if (!totals.has(t.category)) continue;
    if (type === 'expenditure' && t.amount < 0 && !t.isSaving) {
      totals.set(t.category, totals.get(t.category) + t.amount);
    } else if (type === 'income' && t.amount > 0) {
      totals.set(t.category, totals.get(t.category) + t.amount);
    }
  }
  return totals;
}

export function generateMonthlyCategoryDatasets(monthData, categories, type) {
  const monthlyTotals = monthData.map(m => calculateCategoryTotals(m.transactions, categories, type));
  const datasets = categories
    .map(category => {
      const data = monthlyTotals.map(mt => {
        const val = mt.get(category) || 0;
        return type === 'expenditure' ? (0 - val) : val;
      });
      const total = data.reduce((a, b) => a + b, 0);
      return { category, data, total };
    })
    .filter(ds => ds.data.some(v => v !== 0))
    .sort((a, b) => b.total - a.total);
  const months = monthData.map(m => `${m.month + 1} ${m.year}`);
  return { months, datasets };
}

export function generateOverallCategoryDatasets(transactions, categories, type) {
  const totals = Array.from(calculateCategoryTotals(transactions, categories, type).entries());
  if (type === 'expenditure') {
    return totals.sort((a, b) => a[1] - b[1]);
  } else {
    return totals.filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
  }
}

export function extractCategories(transactions) {
  const cats = new Set();
  for (const t of transactions) cats.add(t.category);
  return Array.from(cats).sort();
}
