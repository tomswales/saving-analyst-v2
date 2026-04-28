import Dexie from 'dexie';

const db = new Dexie('saving_analyst_v2');

db.version(1).stores({
  transactions: 'id, bookingDate, category, referenceString, amount, isSaving',
  settings: 'key'
});

db.version(2).stores({
  transactions: 'id, bookingDate, category, referenceString, amount, isSaving, fingerprint',
  settings: 'key'
});

export default db;
