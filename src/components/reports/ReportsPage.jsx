import { useEffect, useState, useMemo } from 'preact/hooks';
import { currentBalance, otherSavingsBalance, savingGoal, interestRate } from '../../state/store.js';
import { debouncedSetSetting } from '../../db/settings.js';
import { getAll } from '../../db/transactions.js';
import {
  calculateMonthlyBreakdown, summarize, calculateCumulativeSavings,
  generateSavingsProjection, generateMonthlyCategoryDatasets,
  generateOverallCategoryDatasets, extractCategories
} from '../../lib/calculations.js';
import { SummaryStats } from './SummaryStats.jsx';
import { IncomeExpenseChart } from './IncomeExpenseChart.jsx';
import { CumulativeSavingsChart } from './CumulativeSavingsChart.jsx';
import { SavingsProjectionChart } from './SavingsProjectionChart.jsx';
import { CategoryExpenseChart } from './CategoryExpenseChart.jsx';
import { CategoryIncomeChart } from './CategoryIncomeChart.jsx';
import { OverallExpenseDonut } from './OverallExpenseDonut.jsx';
import { OverallIncomeDonut } from './OverallIncomeDonut.jsx';

export function ReportsPage() {
  const [allTransactions, setAllTransactions] = useState([]);

  useEffect(() => {
    getAll().then(setAllTransactions);
  }, []);

  const cb = currentBalance.value;
  const osb = otherSavingsBalance.value;
  const sg = savingGoal.value;
  const ir = interestRate.value;

  const currentSavings = (parseFloat(cb) || 0) + (parseFloat(osb) || 0);

  const monthData = useMemo(() => calculateMonthlyBreakdown(allTransactions), [allTransactions]);
  const summary = useMemo(() => summarize(monthData, currentSavings, sg), [monthData, currentSavings, sg]);
  const cumulativeSavings = useMemo(() => calculateCumulativeSavings(monthData, currentSavings), [monthData, currentSavings]);
  const projection = useMemo(() => generateSavingsProjection(monthData, currentSavings, sg, ir), [monthData, currentSavings, sg, ir]);

  const categories = useMemo(() => extractCategories(allTransactions), [allTransactions]);
  const expenseDatasets = useMemo(() => generateMonthlyCategoryDatasets(monthData, categories, 'expenditure'), [monthData, categories]);
  const incomeDatasets = useMemo(() => generateMonthlyCategoryDatasets(monthData, categories, 'income'), [monthData, categories]);
  const overallExpense = useMemo(() => generateOverallCategoryDatasets(allTransactions, categories, 'expenditure'), [allTransactions, categories]);
  const overallIncome = useMemo(() => generateOverallCategoryDatasets(allTransactions, categories, 'income'), [allTransactions, categories]);

  function updateSetting(signal, key, raw) {
    const val = parseFloat(raw) || 0;
    signal.value = val;
    debouncedSetSetting(key, val);
  }

  if (allTransactions.length === 0) {
    return (
      <div class="empty-state">
        <p>No transactions loaded. Import a CSV file on the Transactions page.</p>
      </div>
    );
  }

  return (
    <div>
      <div class="settings-panel">
        <div class="settings-grid">
          <div class="setting-field">
            <label>Current balance (EUR)</label>
            <input type="number" value={cb} onInput={e => updateSetting(currentBalance, 'currentBalance', e.target.value)} />
          </div>
          <div class="setting-field">
            <label>Other savings (EUR)</label>
            <input type="number" value={osb} onInput={e => updateSetting(otherSavingsBalance, 'otherSavingsBalance', e.target.value)} />
          </div>
          <div class="setting-field">
            <label>Saving goal (EUR)</label>
            <input type="number" value={sg} onInput={e => updateSetting(savingGoal, 'savingGoal', e.target.value)} />
          </div>
          <div class="setting-field">
            <label>Interest rate</label>
            <div class="range-wrap">
              <input type="range" min="0" max="100" step="1" value={ir} onInput={e => updateSetting(interestRate, 'interestRate', e.target.value)} />
              <span class="range-value">{ir}%</span>
            </div>
          </div>
        </div>
      </div>

      <SummaryStats summary={summary} />

      <div class="chart-section">
        <h3>Income & Expenditure by Month</h3>
        <IncomeExpenseChart monthData={monthData} />
      </div>

      <div class="chart-section">
        <h3>Cumulative Savings</h3>
        <CumulativeSavingsChart data={cumulativeSavings} />
      </div>

      <div class="chart-section">
        <h3>Savings Projection</h3>
        <SavingsProjectionChart data={projection} savingGoal={sg} interestRate={ir} />
      </div>

      <div class="chart-section">
        <h3>Expenditure by Category (Monthly)</h3>
        <CategoryExpenseChart data={expenseDatasets} />
      </div>

      <div class="chart-section">
        <h3>Income by Category (Monthly)</h3>
        <CategoryIncomeChart data={incomeDatasets} />
      </div>

      <div class="chart-section">
        <h3>Overall Expenditure by Category</h3>
        <OverallExpenseDonut data={overallExpense} />
      </div>

      <div class="chart-section">
        <h3>Overall Income by Category</h3>
        <OverallIncomeDonut data={overallIncome} />
      </div>
    </div>
  );
}
