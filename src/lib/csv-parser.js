import { parseSparkasseDate } from './dates.js';

export function parseSparkasseCSV(csvText) {
  const lines = csvText.split('\n');
  const headers = parseCSVLine(lines[0]);
  return lines.slice(1)
    .filter(line => line.trim())
    .map(line => {
      const values = parseCSVLine(line);
      const row = Object.fromEntries(headers.map((h, i) => [h, values[i] ?? '']));
      return buildTransaction(row);
    })
    .sort((a, b) => a.bookingDate - b.bookingDate);
}

export function parseCSVLine(line) {
  const fields = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (i + 1 < line.length && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        current += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',' || ch === ';') {
        fields.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
  }
  fields.push(current.trim());
  return fields;
}

function buildTransaction(row) {
  const counterparty = row['Beguenstigter/Zahlungspflichtiger'] ?? '';
  const iban = row['Kontonummer/IBAN'] ?? '';
  const transactionType = row['Buchungstext'] ?? '';
  const purpose = row['Verwendungszweck'] ?? '';
  const rawBookingDate = row['Buchungstag'] ?? '';
  const rawValutaDate = row['Valutadatum'] ?? '';
  const rawAmount = row['Betrag'] ?? '';

  const fingerprint = [
    rawBookingDate, rawValutaDate, rawAmount,
    counterparty, iban, transactionType, purpose
  ].join('|');

  return {
    id: crypto.randomUUID(),
    bookingDate: parseSparkasseDate(rawBookingDate),
    bookingDateStr: rawBookingDate,
    valutaDate: rawValutaDate ? parseSparkasseDate(rawValutaDate) : null,
    counterparty,
    iban,
    transactionType,
    purpose,
    amount: parseGermanDecimal(rawAmount),
    currency: row['Waehrung'] ?? 'EUR',
    referenceString: (counterparty && iban)
      ? counterparty + '%' + iban
      : transactionType,
    fingerprint,
    category: 'Undefined',
    isSaving: false
  };
}

export function parseGermanDecimal(str) {
  return parseFloat(str.replace(/\./g, '').replace(',', '.'));
}
