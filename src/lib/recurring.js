const DAY_MS = 86400000;

const FREQ_RANGES = [
  { min: 5, max: 10, label: 'Weekly', perYear: 52 },
  { min: 12, max: 18, label: 'Bi-weekly', perYear: 26 },
  { min: 25, max: 38, label: 'Monthly', perYear: 12 },
  { min: 80, max: 100, label: 'Quarterly', perYear: 4 },
  { min: 330, max: 400, label: 'Yearly', perYear: 1 },
];

function median(arr) {
  const sorted = [...arr].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function stddev(arr) {
  const mean = arr.reduce((s, v) => s + v, 0) / arr.length;
  const variance = arr.reduce((s, v) => s + (v - mean) ** 2, 0) / arr.length;
  return { mean, stddev: Math.sqrt(variance) };
}

function classifyFrequency(medianDays, intervals) {
  for (const range of FREQ_RANGES) {
    if (medianDays >= range.min && medianDays <= range.max) {
      return { label: range.label, perYear: range.perYear };
    }
  }
  const { mean, stddev: sd } = stddev(intervals);
  const cv = mean > 0 ? sd / mean : Infinity;
  if (cv < 0.35) {
    const rounded = Math.round(medianDays);
    return { label: `~${rounded}d`, perYear: 365.25 / rounded };
  }
  return null;
}

function amountVariation(amounts) {
  const { mean, stddev: sd } = stddev(amounts);
  const cv = mean !== 0 ? sd / Math.abs(mean) : 0;
  if (cv < 0.02) return 'Fixed';
  if (cv < 0.15) return 'Slight';
  return 'Variable';
}

export function detectRecurring(transactions) {
  const groups = new Map();
  for (const t of transactions) {
    if (!t.referenceString) continue;
    const key = t.referenceString;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(t);
  }

  const series = [];

  for (const [refStr, txs] of groups) {
    if (txs.length < 3) continue;

    txs.sort((a, b) => a.bookingDate - b.bookingDate);

    // Collect unique booking dates to avoid 0-day intervals
    // when multiple transactions land on the same day
    const uniqueDates = [];
    for (const t of txs) {
      if (!uniqueDates.length || t.bookingDate !== uniqueDates[uniqueDates.length - 1]) {
        uniqueDates.push(t.bookingDate);
      }
    }

    if (uniqueDates.length < 3) continue;

    const intervals = [];
    for (let i = 1; i < uniqueDates.length; i++) {
      intervals.push((uniqueDates[i] - uniqueDates[i - 1]) / DAY_MS);
    }

    const medianInterval = median(intervals);
    const freq = classifyFrequency(medianInterval, intervals);
    if (!freq) continue;

    // Track how many transactions per occurrence for monthly estimate
    const txsPerOccurrence = txs.length / uniqueDates.length;

    const amounts = txs.map(t => t.amount);
    const avgAmount = amounts.reduce((s, v) => s + v, 0) / amounts.length;
    const minAmount = Math.min(...amounts);
    const maxAmount = Math.max(...amounts);

    const recentSlice = amounts.slice(-Math.min(3, amounts.length));
    const currentAmount = recentSlice.reduce((s, v) => s + v, 0) / recentSlice.length;

    const isConfirmed = txs.some(t => t.transactionType === 'Dauerauftrag');
    const lastDate = txs[txs.length - 1].bookingDate;
    const isActive = (Date.now() - lastDate) / DAY_MS <= medianInterval * 1.5;

    const counterparty = (txs[0].counterparty || txs[0].transactionType || refStr).replace(/\s+/g, ' ').trim();
    const iban = txs[0].iban || '';
    const category = txs[0].category || 'Undefined';

    series.push({
      referenceString: refStr,
      counterparty,
      iban,
      category,
      frequency: txsPerOccurrence > 1.5
        ? `${freq.label} (${Math.round(txsPerOccurrence)}x)`
        : freq.label,
      perYear: freq.perYear * txsPerOccurrence,
      medianIntervalDays: medianInterval,
      count: txs.length,
      avgAmount,
      currentAmount,
      minAmount,
      maxAmount,
      variation: amountVariation(amounts),
      firstSeen: txs[0].bookingDate,
      lastSeen: lastDate,
      isConfirmed,
      isActive,
      lastTransactions: txs.slice(-5).reverse(),
    });
  }

  series.sort((a, b) => Math.abs(b.currentAmount) - Math.abs(a.currentAmount));
  return series;
}

export function summarizeRecurring(series) {
  let monthlyExpenditure = 0;
  let monthlyIncome = 0;
  let activeCount = 0;
  let stoppedCount = 0;

  for (const s of series) {
    const monthly = s.currentAmount * (s.perYear / 12);
    if (s.isActive) {
      activeCount++;
      if (monthly < 0) monthlyExpenditure += monthly;
      else monthlyIncome += monthly;
    } else {
      stoppedCount++;
    }
  }

  return {
    monthlyExpenditure,
    monthlyIncome,
    monthlyNet: monthlyIncome + monthlyExpenditure,
    activeCount,
    stoppedCount,
  };
}
