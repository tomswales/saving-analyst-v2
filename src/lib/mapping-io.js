import db from '../db/schema.js';

export function exportMappings(transactions) {
  const categoryMap = {};
  for (const t of transactions) {
    if (t.category !== 'Undefined' && !categoryMap[t.referenceString]) {
      categoryMap[t.referenceString] = t.category;
    }
  }
  const savingsTransfers = transactions
    .filter(t => t.isSaving)
    .map(t => [JSON.stringify(t.referenceString + '-' + t.bookingDate + '-' + t.amount), true]);

  const data = JSON.stringify({ mapping: Object.entries(categoryMap), savingsTransfers });
  const blob = new Blob([data], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `data ${new Date().toLocaleString()}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function importMappings(file) {
  const text = await file.text();
  const { mapping, savingsTransfers } = JSON.parse(text);
  const categoryMap = new Map(mapping);
  const savingsMap = new Map(savingsTransfers);

  // Apply categories via indexed batch update
  for (const [refString, category] of categoryMap) {
    await db.transactions.where('referenceString').equals(refString).modify({ category });
  }

  // Apply savings flags
  // v1 keys use: JSON.stringify(refString + "-" + Date.toString() + "-" + amount.toFixed(2))
  // v2 keys use: JSON.stringify(refString + "-" + timestamp + "-" + amount)
  // We try multiple key formats to match both v1 and v2 exports
  const allTransactions = await db.transactions.toArray();
  for (const t of allTransactions) {
    const dateObj = new Date(t.bookingDate);
    const amountStr = t.amount.toFixed(2);

    // v2 format: timestamp number + raw number
    const v2Key = JSON.stringify(t.referenceString + '-' + t.bookingDate + '-' + t.amount);
    // v1 format: Date.toString() + amount as "10.50" string
    const v1Key = JSON.stringify(t.referenceString + '-' + dateObj.toString() + '-' + amountStr);
    // v1 alternate: Date object may have been stored via moment.utc, try UTC string
    const v1KeyUtc = JSON.stringify(t.referenceString + '-' + dateObj.toUTCString() + '-' + amountStr);
    // v1 alternate: toISOString format
    const v1KeyIso = JSON.stringify(t.referenceString + '-' + dateObj.toISOString() + '-' + amountStr);

    if (savingsMap.get(v1Key) === true ||
        savingsMap.get(v2Key) === true ||
        savingsMap.get(v1KeyUtc) === true ||
        savingsMap.get(v1KeyIso) === true) {
      await db.transactions.update(t.id, { isSaving: true });
    }
  }
}
