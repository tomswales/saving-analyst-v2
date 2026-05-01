# Saving Analyst v2

Personal finance web app for Sparkasse Germany account transactions.

## About

I built this app to help me understand my family's monthly income and expenditure, and to run analytics to see how much we are saving and how long it will take to reach a saving goal.

This is a complete rewrite of the [original Saving Analyst](https://github.com/tomswales/saving_analyst), rebuilt with a modern, lightweight stack.

**Note: This is for people with Sparkasse Germany bank accounts. It may not work with other banks.**

## Features

- **No server required** — all transaction data is stored in the browser using IndexedDB
- **Smart categorisation** — categorise each counterparty once and all matching transactions are labelled automatically
- **Category suggestions** — a built-in Naive Bayes classifier suggests categories based on transaction details
- **Smart CSV import** — duplicate detection prevents re-importing the same transactions, and existing category mappings are applied automatically to new records
- **Charts and analytics:**
  - Income and expenditure by month (bar + line)
  - Cumulative savings over time with savings rate trend indicator
  - Savings projection to goal with compound interest
  - Category breakdowns for income and expenditure (stacked bars and donuts)
  - All chart axes labelled with units (€)
- **Savings goal tracking** — set a target and see how long it will take at your current rate, with or without interest
- **Category export/import** — download your category mappings as CSV and re-apply them later

## What's new in v2

- **Preact** instead of React — ~3 KB vs ~34 KB runtime
- **Vite** instead of Create React App — instant dev server and fast builds
- **Dexie** for IndexedDB — indexed queries instead of loading everything into memory
- **Preact Signals** for state — reactive updates without re-rendering the full component tree
- **No external dependencies** for dates (removed Moment.js) or palettes (removed D3.js and google-palette)
- **Modular architecture** — business logic extracted to `lib/`, persistence to `db/`, thin UI components
- **Duplicate detection** — fingerprint-based deduplication on CSV import
- **Savings rate indicator** — stepped trend line on the cumulative savings chart showing how the average monthly savings rate changes over time
- **Auto-build on commit** — a pre-commit hook rebuilds the `docs/` folder for GitHub Pages deployment

## Tech stack

Preact, Vite, Dexie, Chart.js

## Installation and running

### Web version

https://tomswales.github.io/saving-analyst-v2/

### Run locally

```
git clone https://github.com/tomswales/saving-analyst-v2.git
npm install
npm run dev
```

### Build for production

```
npm run build
```

Output goes to `docs/` for GitHub Pages. This also runs automatically on every git commit via a pre-commit hook.

## Usage

This only works for Sparkasse Germany online banking. It may work for other banks using the same CSV format, but not tested.

1. Login to Sparkasse Online-Banking
2. Go to "Online-Banking Startseite"
3. Go to "Umsätze" and select the account you want to analyse
4. Choose transaction period start and end date (you may need to enter a TAN)
5. Click "Exportieren" and select "CSV-CAMT-Format"
6. In Saving Analyst, click "Click to import" and select your CSV download
7. Your transactions are imported — start analysing
