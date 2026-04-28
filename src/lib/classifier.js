const NOISE_PATTERN = /[0-9]{4,}|[A-Z0-9]{10,}/g;

export function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/\/+/g, ' ')
    .replace(/[%.,;:()]/g, ' ')
    .replace(NOISE_PATTERN, '')
    .split(/\s+/)
    .filter(w => w.length > 1);
}

function jaccardSimilarity(setA, setB) {
  let intersection = 0;
  for (const token of setA) {
    if (setB.has(token)) intersection++;
  }
  const union = setA.size + setB.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

export class TransactionClassifier {
  constructor() {
    this.categories = {};
    this.totalDocs = 0;
    this.docFrequency = {};
  }

  train(transactions) {
    this.categories = {};
    this.totalDocs = 0;
    this.docFrequency = {};

    for (const t of transactions) {
      if (t.category === 'Undefined') continue;

      const category = t.category;
      const tokens = tokenize(t.counterparty);
      const tokenSet = new Set(tokens);
      const transactionType = t.transactionType;

      if (!this.categories[category]) {
        this.categories[category] = {
          docCount: 0,
          counterparties: new Map(),
          tokenCounts: {},
          typeCounts: {}
        };
      }

      const cat = this.categories[category];
      cat.docCount++;
      this.totalDocs++;

      if (!cat.counterparties.has(t.counterparty)) {
        cat.counterparties.set(t.counterparty, { tokens: tokenSet, count: 1 });
      } else {
        cat.counterparties.get(t.counterparty).count++;
      }

      for (const token of tokenSet) {
        cat.tokenCounts[token] = (cat.tokenCounts[token] || 0) + 1;
        this.docFrequency[token] = (this.docFrequency[token] || 0) + 1;
      }

      cat.typeCounts[transactionType] = (cat.typeCounts[transactionType] || 0) + 1;
    }
  }

  predict(counterparty, transactionType) {
    const catNames = Object.keys(this.categories);
    if (catNames.length === 0) return null;

    const queryTokens = tokenize(counterparty);
    const queryTokenSet = new Set(queryTokens);

    // Stage 1: Counterparty similarity matching
    let bestSim = 0;
    let bestSimCategory = null;

    for (const catName of catNames) {
      for (const [, { tokens }] of this.categories[catName].counterparties) {
        const sim = jaccardSimilarity(queryTokenSet, tokens);
        if (sim > bestSim) {
          bestSim = sim;
          bestSimCategory = catName;
        }
      }
    }

    if (bestSim >= 0.5) {
      return { category: bestSimCategory, confidence: bestSim };
    }

    // Stage 2: TF-IDF Naive Bayes
    const vocabSize = Object.keys(this.docFrequency).length;
    let bestScore = -Infinity;
    let bestCategory = null;

    for (const catName of catNames) {
      const cat = this.categories[catName];
      let logScore = Math.log(cat.docCount / this.totalDocs);

      for (const token of queryTokens) {
        const countInCat = cat.tokenCounts[token] || 0;
        const smoothedProb = (countInCat + 1) / (cat.docCount + vocabSize);
        const idf = Math.log(1 + this.totalDocs / (1 + (this.docFrequency[token] || 0)));
        logScore += Math.log(smoothedProb) * idf;
      }

      const typeCount = cat.typeCounts[transactionType] || 0;
      const numTypes = Object.keys(cat.typeCounts).length;
      logScore += Math.log((typeCount + 1) / (cat.docCount + numTypes));

      if (logScore > bestScore) {
        bestScore = logScore;
        bestCategory = catName;
      }
    }

    const confidence = bestCategory ? Math.min(0.95, Math.exp(bestScore) / (Math.exp(bestScore) + 0.01)) : 0;
    return bestCategory ? { category: bestCategory, confidence } : null;
  }

  toJSON() {
    const serializable = {};
    for (const [name, cat] of Object.entries(this.categories)) {
      serializable[name] = {
        ...cat,
        counterparties: Array.from(cat.counterparties.entries()).map(
          ([k, v]) => [k, { tokens: Array.from(v.tokens), count: v.count }]
        )
      };
    }
    return JSON.stringify({
      categories: serializable,
      totalDocs: this.totalDocs,
      docFrequency: this.docFrequency
    });
  }

  static fromJSON(json) {
    const data = JSON.parse(json);
    const clf = new TransactionClassifier();
    clf.totalDocs = data.totalDocs;
    clf.docFrequency = data.docFrequency;
    for (const [name, cat] of Object.entries(data.categories)) {
      clf.categories[name] = {
        ...cat,
        counterparties: new Map(
          cat.counterparties.map(([k, v]) => [k, { tokens: new Set(v.tokens), count: v.count }])
        )
      };
    }
    return clf;
  }
}
