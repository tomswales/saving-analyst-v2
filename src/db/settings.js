import db from './schema.js';

export async function getSetting(key, defaultValue = 0) {
  const record = await db.settings.get(key);
  return record ? record.value : defaultValue;
}

export async function setSetting(key, value) {
  await db.settings.put({ key, value });
}

export async function getAllSettings() {
  const records = await db.settings.toArray();
  const settings = {};
  for (const r of records) settings[r.key] = r.value;
  return settings;
}

let debounceTimers = {};
export function debouncedSetSetting(key, value) {
  clearTimeout(debounceTimers[key]);
  debounceTimers[key] = setTimeout(() => setSetting(key, value), 500);
}
