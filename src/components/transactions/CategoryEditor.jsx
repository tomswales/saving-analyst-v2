import { useState, useMemo, useEffect } from 'preact/hooks';
import { filters, categoryList, refreshCategoryList } from '../../state/store.js';
import { categorizeByReference, getAll } from '../../db/transactions.js';
import { setSetting, getSetting } from '../../db/settings.js';
import { TransactionClassifier } from '../../lib/classifier.js';

let classifierInstance = null;

export async function rebuildClassifier() {
  const all = await getAll();
  const clf = new TransactionClassifier();
  clf.train(all);
  classifierInstance = clf;
  await setSetting('classifierCache', clf.toJSON());
}

export function CategoryEditor({ transaction: t, onReload }) {
  const [newName, setNewName] = useState('');
  const [editing, setEditing] = useState(false);

  const categories = categoryList.value;

  const prediction = useMemo(() => {
    if (t.category !== 'Undefined' || !classifierInstance) return null;
    const result = classifierInstance.predict(t.counterparty, t.transactionType);
    return result && result.confidence >= 0.3 ? result : null;
  }, [t.id, t.category]);

  // Load cached classifier on first render
  useEffect(() => {
    if (!classifierInstance) {
      getSetting('classifierCache', null).then(cached => {
        if (cached) {
          classifierInstance = TransactionClassifier.fromJSON(cached);
        }
      });
    }
  }, []);

  async function assignCategory(category) {
    await categorizeByReference(t.referenceString, category);
    await rebuildClassifier();
    await refreshCategoryList();
    setNewName('');
    setEditing(false);
    filters.value = { ...filters.value, displayLimit: 50, category: '' };
    onReload();
  }

  if (t.category !== 'Undefined' && !editing) {
    return (
      <div class="category-editor">
        <span class="category-label" onClick={() => setEditing(true)} style="cursor:pointer" title="Click to change">
          {t.category}
        </span>
      </div>
    );
  }

  return (
    <div class="category-editor">
      {newName.length === 0 && categories.length > 0 && (
        <select
          value=""
          onChange={e => {
            if (e.target.value === '__none__') {
              assignCategory('Undefined');
            } else if (e.target.value) {
              assignCategory(e.target.value);
            }
          }}
        >
          <option value="">Select category</option>
          <option value="__none__">None</option>
          {categories.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      )}

      <input
        type="text"
        placeholder="New category"
        value={newName}
        onInput={e => setNewName(e.target.value)}
        style="width: 120px"
      />
      {newName.length > 0 && (
        <button class="btn btn-small" onClick={() => assignCategory(newName)}>
          Save category
        </button>
      )}

      {prediction && newName.length === 0 && (
        <span class="category-suggestion">
          <span class="suggestion-text">{prediction.category}</span>
          <button class="btn btn-small" onClick={() => assignCategory(prediction.category)}>
            Confirm
          </button>
        </span>
      )}

      {editing && t.category !== 'Undefined' && (
        <button class="btn btn-small" onClick={() => setEditing(false)}>Cancel</button>
      )}
    </div>
  );
}
