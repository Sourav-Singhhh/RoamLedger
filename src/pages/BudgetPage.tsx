import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ChevronRight,
  Edit2,
  FilterX,
  Plus,
  Trash2,
  Wallet,
  X,
} from 'lucide-react';
import type { ExpenseCategory, ExpenseItem, PageId, Trip } from '../types/travel';
import {
  CATEGORY_COLORS,
  computeTripStats,
  EXPENSE_CATEGORIES,
  formatInr,
  formatTripAmount,
} from '../data/sampleTravelData';
import { ConfirmDeleteModal } from '../components/SharedModals';

interface BudgetPageProps {
  trip: Trip | null;
  autoOpenAddExpense?: boolean;
  onNavigate: (page: PageId) => void;
  onUpdateCategoryBudget: (
    tripId: string,
    category: ExpenseCategory,
    amount: number
  ) => void;
  onSaveExpense: (tripId: string, expense: ExpenseItem, isEdit: boolean) => void;
  onDeleteExpense: (tripId: string, expenseId: string) => void;
}

export const BudgetPage: React.FC<BudgetPageProps> = ({
  trip,
  autoOpenAddExpense,
  onNavigate,
  onUpdateCategoryBudget,
  onSaveExpense,
  onDeleteExpense,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | ExpenseCategory>('ALL');
  const [modalOpen, setModalOpen] = useState(Boolean(autoOpenAddExpense));
  const [editingExpense, setEditingExpense] = useState<ExpenseItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ExpenseItem | null>(null);

  const [expTitle, setExpTitle] = useState('');
  const [expCategory, setExpCategory] = useState<ExpenseCategory>('Food');
  const [expAmount, setExpAmount] = useState<number>(600);
  const [expDate, setExpDate] = useState('2026-07-19');
  const [expNote, setExpNote] = useState('');
  const [formError, setFormError] = useState('');

  const categoryTotals = useMemo(() => {
    const map: Record<ExpenseCategory, number> = {
      Transport: 0,
      Accommodation: 0,
      Food: 0,
      Activities: 0,
      Shopping: 0,
      Miscellaneous: 0,
    };
    if (!trip) return map;
    trip.expenses.forEach((e) => {
      map[e.category] += e.amount;
    });
    return map;
  }, [trip]);

  if (!trip) {
    return (
      <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center space-y-3">
        <Wallet className="w-10 h-10 text-slate-300 mx-auto" />
        <h2 className="text-lg font-bold text-[#0F172A]">No trip selected</h2>
        <p className="text-xs text-slate-600">
          Select or create a trip from Home to manage budgets and expenses.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="px-4 py-2 rounded-xl bg-[#0D9488] text-white text-xs font-semibold cursor-pointer"
        >
          Back to Home
        </button>
      </div>
    );
  }

  const stats = computeTripStats(trip);
  const filteredExpenses =
    categoryFilter === 'ALL'
      ? trip.expenses
      : trip.expenses.filter((e) => e.category === categoryFilter);

  const openAddModal = () => {
    setEditingExpense(null);
    setExpTitle('');
    setExpCategory('Food');
    setExpAmount(600);
    setExpDate('2026-07-19');
    setExpNote('');
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (exp: ExpenseItem) => {
    setEditingExpense(exp);
    setExpTitle(exp.title);
    setExpCategory(exp.category);
    setExpAmount(exp.amount);
    setExpDate(exp.date);
    setExpNote(exp.note ?? '');
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expTitle.trim() || expAmount <= 0) {
      setFormError('Please enter an expense title and an amount greater than ₹0.');
      return;
    }
    const payload: ExpenseItem = {
      id: editingExpense ? editingExpense.id : `exp-${Date.now()}`,
      title: expTitle.trim(),
      category: expCategory,
      amount: Math.round(expAmount),
      date: expDate || '2026-07-19',
      note: expNote.trim() || undefined,
    };
    onSaveExpense(trip.id, payload, Boolean(editingExpense));
    setModalOpen(false);
  };

  // Compute SVG donut segments safely
  const totalActualForDonut = Math.max(1, stats.actualSpent);
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const donutSegments = EXPENSE_CATEGORIES.reduce<
    Array<{
      cat: ExpenseCategory;
      val: number;
      strokeDasharray: string;
      strokeDashoffset: number;
      cumulative: number;
    }>
  >((acc, cat) => {
    const val = categoryTotals[cat];
    const ratio = val / totalActualForDonut;
    const prevCumulative = acc.length > 0 ? acc[acc.length - 1].cumulative : 0;
    const strokeDasharray = `${ratio * circumference} ${circumference}`;
    const strokeDashoffset = -prevCumulative;
    acc.push({
      cat,
      val,
      strokeDasharray,
      strokeDashoffset,
      cumulative: prevCumulative + ratio * circumference,
    });
    return acc;
  }, []);

  return (
    <div className="space-y-6">
      {/* Breadcrumb & Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-xs text-slate-500 mb-1">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="hover:text-[#0D9488] cursor-pointer"
            >
              Home
            </button>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="font-semibold text-[#0F172A]">Budget &amp; Expenses</span>
          </nav>
          <h1 className="text-2xl font-bold text-[#0F172A]">
            Budget &amp; Expenses · {trip.title}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600">
            Track category estimates against actual spending. Updates recalculate Home &amp; Assistant totals immediately.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs sm:text-sm font-semibold shadow-sm cursor-pointer active:scale-[0.98]"
        >
          <Plus className="w-4 h-4" />
          Add Expense
        </button>
      </div>

      {/* Warning Alert when >= 85% spent */}
      {stats.isNearOrOverLimit && (
        <div
          role="alert"
          className={`rounded-2xl p-4 border flex items-start gap-3 ${
            stats.remainingBudget < 0
              ? 'bg-red-50 border-red-300 text-red-900'
              : 'bg-amber-50 border-amber-300 text-amber-950'
          }`}
        >
          <AlertTriangle
            className={`w-5 h-5 shrink-0 mt-0.5 ${
              stats.remainingBudget < 0 ? 'text-red-600' : 'text-amber-600'
            }`}
          />
          <div className="text-xs sm:text-sm">
            <p className="font-bold">
              {stats.remainingBudget < 0
                ? `Over Budget Alert: Exceeded by ${formatInr(Math.abs(stats.remainingBudget))}`
                : `Budget Warning: ${stats.percentUsed}% of your total budget is spent`}
            </p>
            <p className="opacity-85 mt-0.5">
              Review high-spend categories below or adjust planned estimates to stay on target.
            </p>
          </div>
        </div>
      )}

      {/* Top 4 Metric Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-2xs">
          <div className="text-xs font-medium text-slate-500">Total Budget</div>
          <div className="text-xl font-bold text-[#0F172A] mt-1">
            {formatTripAmount(stats.totalBudget, trip)}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">{trip.currencyCode} · {trip.scope}</div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-2xs">
          <div className="text-xs font-medium text-slate-500">Planned Estimate</div>
          <div className="text-xl font-bold text-[#0F172A] mt-1">
            {formatInr(stats.plannedEstimate)}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Sum of 6 category targets</div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-2xs">
          <div className="text-xs font-medium text-slate-500">Actual Spent</div>
          <div className="text-xl font-bold text-[#0F172A] mt-1">
            {formatTripAmount(stats.actualSpent, trip)}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {trip.expenses.length} recorded transactions
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-2xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Remaining</span>
            <span
              className={`text-xs font-bold ${
                stats.remainingBudget < 0
                  ? 'text-red-600'
                  : stats.isNearOrOverLimit
                    ? 'text-amber-600'
                    : 'text-[#0D9488]'
              }`}
            >
              {stats.percentUsed}% used
            </span>
          </div>
          <div
            className={`text-xl font-bold ${
              stats.remainingBudget < 0
                ? 'text-red-600'
                : stats.isNearOrOverLimit
                  ? 'text-amber-600'
                  : 'text-[#0D9488]'
            }`}
          >
            {formatInr(stats.remainingBudget)}
          </div>
          <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
            <div
              className={`h-full rounded-full ${
                stats.percentUsed >= 100
                  ? 'bg-red-500'
                  : stats.isNearOrOverLimit
                    ? 'bg-amber-500'
                    : 'bg-[#0D9488]'
              }`}
              style={{ width: `${Math.min(100, stats.percentUsed)}%` }}
            />
          </div>
        </div>
      </section>

      {/* Middle Section: Category Estimates + Interactive Donut & Bar Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Category Estimates Table */}
        <section className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 p-5 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#0F172A]">Category Budgets</h2>
            <span className="text-xs text-slate-500">Click row to filter ledger</span>
          </div>

          <div className="divide-y divide-slate-100">
            {EXPENSE_CATEGORIES.map((cat) => {
              const planned = trip.categoryBudgets[cat] || 0;
              const actual = categoryTotals[cat];
              const over = actual > planned && planned > 0;
              const isFiltered = categoryFilter === cat;

              return (
                <div
                  key={cat}
                  onClick={() => setCategoryFilter(isFiltered ? 'ALL' : cat)}
                  className={`py-2.5 px-2 rounded-xl flex flex-wrap items-center justify-between gap-3 cursor-pointer transition-colors ${
                    isFiltered ? 'bg-teal-50/70' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-[140px]">
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: CATEGORY_COLORS[cat] }}
                    />
                    <span className="text-xs sm:text-sm font-semibold text-[#0F172A]">
                      {cat}
                    </span>
                  </div>

                  <div
                    className="flex items-center gap-2 text-xs"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span className="text-slate-500">Est. ₹</span>
                    <input
                      type="number"
                      min={0}
                      step={250}
                      aria-label={`Planned budget for ${cat}`}
                      value={planned}
                      onChange={(e) =>
                        onUpdateCategoryBudget(
                          trip.id,
                          cat,
                          Math.max(0, Number(e.target.value) || 0)
                        )
                      }
                      className="w-24 px-2 py-1 rounded-lg border border-slate-300 text-xs font-semibold text-[#0F172A]"
                    />
                  </div>

                  <div className="text-right min-w-[110px]">
                    <div
                      className={`text-xs sm:text-sm font-bold ${
                        over ? 'text-red-600' : 'text-[#0F172A]'
                      }`}
                    >
                      {formatInr(actual)}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {planned > 0
                        ? `${Math.round((actual / planned) * 100)}% of est.`
                        : 'No est.'}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Visual Donut + Planned vs Actual Bars */}
        <section className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 p-5 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#0F172A]">Spending Insights</h2>
            <span className="text-xs text-slate-500">Planned vs. Actual</span>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-5">
            <div className="relative w-36 h-36 shrink-0">
              <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="#F1F5F9"
                  strokeWidth="18"
                />
                {stats.actualSpent > 0 &&
                  donutSegments.map(
                    (seg) =>
                      seg.val > 0 && (
                        <circle
                          key={seg.cat}
                          cx="70"
                          cy="70"
                          r={radius}
                          fill="none"
                          stroke={CATEGORY_COLORS[seg.cat]}
                          strokeWidth="18"
                          strokeDasharray={seg.strokeDasharray}
                          strokeDashoffset={seg.strokeDashoffset}
                          className="cursor-pointer hover:opacity-80"
                          onClick={() =>
                            setCategoryFilter((prev) =>
                              prev === seg.cat ? 'ALL' : seg.cat
                            )
                          }
                        />
                      )
                  )}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                <span className="text-[10px] text-slate-500 font-medium">Spent</span>
                <span className="text-xs font-bold text-[#0F172A]">
                  {formatInr(stats.actualSpent)}
                </span>
              </div>
            </div>

            <div className="flex-1 w-full space-y-2 text-xs">
              {EXPENSE_CATEGORIES.map((cat) => {
                const actual = categoryTotals[cat];
                const planned = trip.categoryBudgets[cat] || 1;
                const pct = Math.min(100, Math.round((actual / planned) * 100));
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() =>
                      setCategoryFilter((prev) => (prev === cat ? 'ALL' : cat))
                    }
                    className="w-full text-left space-y-1 cursor-pointer group"
                  >
                    <div className="flex justify-between">
                      <span className="font-medium text-slate-700 group-hover:text-[#0D9488]">
                        {cat}
                      </span>
                      <span className="font-semibold text-[#0F172A]">
                        {formatInr(actual)}
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: CATEGORY_COLORS[cat],
                        }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* Expense Ledger */}
      <section className="rounded-2xl bg-white border border-slate-200 p-5 shadow-2xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#0F172A]">
              Expense Ledger ({filteredExpenses.length})
            </h2>
            <p className="text-xs text-slate-500">
              Filter by category or add, edit, or delete individual expenses.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCategoryFilter('ALL')}
              className={`px-2.5 py-1 rounded-full text-xs font-semibold border cursor-pointer ${
                categoryFilter === 'ALL'
                  ? 'bg-[#0F172A] text-white border-[#0F172A]'
                  : 'bg-slate-50 text-slate-700 border-slate-200'
              }`}
            >
              All
            </button>
            {EXPENSE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-2.5 py-1 rounded-full text-xs font-semibold border cursor-pointer ${
                  categoryFilter === cat
                    ? 'bg-[#0D9488] text-white border-[#0D9488]'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {cat}
              </button>
            ))}
            {categoryFilter !== 'ALL' && (
              <button
                type="button"
                onClick={() => setCategoryFilter('ALL')}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold text-[#0D9488] hover:underline cursor-pointer"
              >
                <FilterX className="w-3.5 h-3.5" />
                Reset filters
              </button>
            )}
          </div>
        </div>

        {filteredExpenses.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500 border border-dashed border-slate-200 rounded-xl space-y-2">
            <p>No expenses recorded for this filter yet.</p>
            <button
              type="button"
              onClick={openAddModal}
              className="px-3.5 py-2 rounded-xl bg-[#0D9488] text-white font-semibold cursor-pointer"
            >
              + Add Expense
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-2.5 pr-3 font-semibold">Date</th>
                  <th className="py-2.5 pr-3 font-semibold">Expense</th>
                  <th className="py-2.5 pr-3 font-semibold">Category</th>
                  <th className="py-2.5 pr-3 font-semibold text-right">Amount</th>
                  <th className="py-2.5 pl-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredExpenses.map((exp) => (
                  <tr key={exp.id} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-3 text-xs text-slate-500 whitespace-nowrap">
                      {exp.date}
                    </td>
                    <td className="py-3 pr-3">
                      <div className="font-semibold text-[#0F172A]">{exp.title}</div>
                      {exp.note && (
                        <div className="text-[11px] text-slate-500">{exp.note}</div>
                      )}
                    </td>
                    <td className="py-3 pr-3">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-800 text-[11px] font-semibold">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: CATEGORY_COLORS[exp.category] }}
                        />
                        {exp.category}
                      </span>
                    </td>
                    <td className="py-3 pr-3 text-right font-bold text-[#0F172A] whitespace-nowrap">
                      {formatInr(exp.amount)}
                    </td>
                    <td className="py-3 pl-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditModal(exp)}
                          aria-label={`Edit ${exp.title}`}
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(exp)}
                          aria-label={`Delete ${exp.title}`}
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Add / Edit Expense Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={editingExpense ? 'Edit Expense' : 'Add Expense'}
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0F172A]">
                {editingExpense ? 'Edit Expense' : 'Record New Expense'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close expense modal"
                className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-3 text-xs">
              {formError && (
                <div role="alert" className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 font-medium">
                  {formError}
                </div>
              )}

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Expense Title
                </label>
                <input
                  type="text"
                  value={expTitle}
                  onChange={(e) => setExpTitle(e.target.value)}
                  placeholder="e.g., Sunset Cafe & Snacks"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Category
                  </label>
                  <select
                    value={expCategory}
                    onChange={(e) => setExpCategory(e.target.value as ExpenseCategory)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    {EXPENSE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Amount (₹)
                  </label>
                  <input
                    type="number"
                    min={1}
                    step={10}
                    value={expAmount}
                    onChange={(e) => setExpAmount(Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Date</label>
                <input
                  type="date"
                  value={expDate}
                  onChange={(e) => setExpDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Note (Optional)
                </label>
                <input
                  type="text"
                  value={expNote}
                  onChange={(e) => setExpNote(e.target.value)}
                  placeholder="Receipt or payment method"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-semibold cursor-pointer"
                >
                  Save Expense
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        title="Delete Expense"
        message={`Remove "${deleteTarget?.title}" (${deleteTarget ? formatInr(deleteTarget.amount) : ''}) from ${trip.title}?`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            onDeleteExpense(trip.id, deleteTarget.id);
          }
          setDeleteTarget(null);
        }}
      />
    </div>
  );
};
