import db from './schema.js';

export async function getPage({ sortBy, category, showUncategorized, transactionType, savingsOnly }, limit) {
  let collection;
  if (sortBy === 'date_desc' || sortBy === 'date_asc') {
    collection = db.transactions.orderBy('bookingDate');
    if (sortBy === 'date_desc') collection = collection.reverse();
  } else {
    collection = db.transactions.orderBy('amount');
    if (sortBy === 'amt_desc') collection = collection.reverse();
  }
  if (showUncategorized) collection = collection.and(t => t.category === 'Undefined');
  if (category) collection = collection.and(t => t.category === category);
  if (transactionType === 'income') collection = collection.and(t => t.amount >= 0);
  if (transactionType === 'expenditure') collection = collection.and(t => t.amount < 0);
  if (savingsOnly) collection = collection.and(t => t.isSaving === true);
  return collection.limit(limit).toArray();
}

export async function replaceAllTransactions(records) {
  await db.transactions.clear();
  await db.transactions.bulkAdd(records);
}

// Compute a comparison key from fields that ALL records have (old and new).
// Old records (pre-migration) lack purpose, valutaDate, and rawAmount,
// so we use only the universally available fields.
function mergeKey(record) {
  return [
    record.bookingDateStr || '',
    String(record.amount),
    record.counterparty || '',
    record.iban || '',
    record.transactionType || ''
  ].join('|');
}

function countByKey(records) {
  const counts = {};
  for (const r of records) {
    const k = mergeKey(r);
    counts[k] = (counts[k] || 0) + 1;
  }
  return counts;
}

export async function mergeCSV(records) {
  const existing = await db.transactions.toArray();
  const existingCounts = countByKey(existing);
  const newCounts = countByKey(records);

  // Build a map of referenceString → category from existing transactions
  const categoryMap = {};
  for (const t of existing) {
    if (t.category && t.category !== 'Undefined') {
      categoryMap[t.referenceString] = t.category;
    }
  }

  const toAdd = [];
  const clashes = [];
  const consumed = {};

  for (const r of records) {
    const k = mergeKey(r);
    consumed[k] = (consumed[k] || 0) + 1;
    const existingCount = existingCounts[k] || 0;

    if (consumed[k] <= existingCount) {
      continue; // duplicate — skip
    }

    if (existingCount > 0 && newCounts[k] > existingCount) {
      // Ambiguous: more copies in new CSV than in DB, can't tell which are new
      clashes.push(r);
    } else {
      // Apply existing category mapping
      if (categoryMap[r.referenceString]) {
        r.category = categoryMap[r.referenceString];
      }
      toAdd.push(r);
    }
  }

  if (toAdd.length > 0) {
    await db.transactions.bulkAdd(toAdd);
  }

  return {
    added: toAdd.length,
    skipped: records.length - toAdd.length - clashes.length,
    clashes
  };
}

export async function deleteOne(id) {
  await db.transactions.delete(id);
}

export async function categorizeByReference(referenceString, category) {
  await db.transactions.where('referenceString').equals(referenceString).modify({ category });
}

export async function toggleSaving(id, isSaving) {
  await db.transactions.update(id, { isSaving });
}

export async function markCategoryAsSaving(category) {
  await db.transactions
    .where('category').equals(category)
    .and(t => t.amount < 0)
    .modify({ isSaving: true });
}

export async function getAll() {
  return db.transactions.orderBy('bookingDate').toArray();
}

export async function clear() {
  await db.transactions.clear();
  await db.settings.clear();
}

export async function count() {
  return db.transactions.count();
}
