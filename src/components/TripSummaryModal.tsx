import React from 'react';
import {
  CalendarDays,
  CheckCircle2,
  ClipboardCopy,
  Luggage,
  Printer,
  Wallet,
  X,
} from 'lucide-react';
import type { Trip } from '../types/travel';
import {
  CATEGORY_COLORS,
  computeTripStats,
  EXPENSE_CATEGORIES,
  formatInr,
  formatTripAmount,
} from '../data/sampleTravelData';

interface TripSummaryModalProps {
  open: boolean;
  trip: Trip | null;
  onClose: () => void;
  onCopySuccess: () => void;
}

export const TripSummaryModal: React.FC<TripSummaryModalProps> = ({
  open,
  trip,
  onClose,
  onCopySuccess,
}) => {
  if (!open || !trip) return null;

  const stats = computeTripStats(trip);
  const totalActivities = trip.itinerary.reduce(
    (sum, d) => sum + d.activities.length,
    0
  );
  const packedCount = trip.packingList.filter((p) => p.packed).length;
  const totalPacking = trip.packingList.length;

  const categoryActuals = EXPENSE_CATEGORIES.reduce<Record<string, number>>(
    (acc, cat) => {
      acc[cat] = trip.expenses
        .filter((e) => e.category === cat)
        .reduce((s, e) => s + e.amount, 0);
      return acc;
    },
    {}
  );

  const handleCopy = async () => {
    const lines = [
      `ROAMLEDGER TRIP SUMMARY — ${trip.title}`,
      `Destination: ${trip.destination} (${trip.scope})`,
      `Dates: ${trip.startDate} – ${trip.endDate} (${trip.durationDays} days, ${totalActivities} activities)`,
      `Total Budget: ${formatTripAmount(stats.totalBudget, trip)}`,
      `Planned Estimate: ${formatInr(stats.plannedEstimate)}`,
      `Actual Spent: ${formatTripAmount(stats.actualSpent, trip)} (${stats.percentUsed}% used)`,
      `Remaining Budget: ${formatTripAmount(stats.remainingBudget, trip)}`,
      `Packing Progress: ${packedCount} of ${totalPacking} items packed`,
      '',
      'Category Breakdown:',
      ...EXPENSE_CATEGORIES.map(
        (cat) =>
          `- ${cat}: Planned ${formatInr(trip.categoryBudgets[cat] || 0)} | Actual ${formatInr(categoryActuals[cat] || 0)}`
      ),
      '',
      'Day-by-Day Schedule:',
      ...trip.itinerary.map(
        (d) =>
          `Day ${d.dayNumber} (${d.dateLabel}): ${d.activities.length} activities — ${d.themeTitle}`
      ),
    ].join('\n');

    try {
      await navigator.clipboard.writeText(lines);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = lines;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    onCopySuccess();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Trip Summary for ${trip.title}`}
      className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="print-summary-container bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#0D9488]">
              Printable Trip Summary Report
            </span>
            <h2 className="text-lg font-bold text-[#0F172A]">{trip.title}</h2>
          </div>

          <div className="no-print flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-[#0F172A] cursor-pointer"
            >
              <ClipboardCopy className="w-3.5 h-3.5 text-[#0D9488]" />
              Copy Summary
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-semibold cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Print / Save PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close trip summary"
              className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Report Body */}
        <div className="flex-1 overflow-y-auto custom-scroll p-6 space-y-6 text-xs">
          {/* Overview Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-slate-500 flex items-center gap-1">
                <CalendarDays className="w-3.5 h-3.5 text-[#0D9488]" />
                Dates
              </div>
              <div className="font-bold text-[#0F172A] mt-1">
                {trip.startDate} – {trip.endDate}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                {trip.scope} · {trip.status}
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-slate-500">Schedule Scope</div>
              <div className="font-bold text-[#0F172A] text-sm mt-1">
                {trip.itinerary.length} Days · {totalActivities} Activities
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5 truncate">
                {trip.destination}
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-slate-500 flex items-center gap-1">
                <Wallet className="w-3.5 h-3.5 text-[#0D9488]" />
                Budget Status
              </div>
              <div className="font-bold text-[#0F172A] text-sm mt-1">
                {formatInr(stats.actualSpent)} / {formatInr(stats.totalBudget)}
              </div>
              <div className="text-[11px] text-[#0D9488] font-semibold mt-0.5">
                {stats.percentUsed}% used · {formatInr(stats.remainingBudget)} left
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-slate-500 flex items-center gap-1">
                <Luggage className="w-3.5 h-3.5 text-[#0D9488]" />
                Packing Readiness
              </div>
              <div className="font-bold text-[#0F172A] text-sm mt-1">
                {packedCount} / {totalPacking} Packed
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                {totalPacking > 0
                  ? `${Math.round((packedCount / totalPacking) * 100)}% complete`
                  : 'No items'}
              </div>
            </div>
          </div>

          {/* Planned vs Actual Category Breakdown */}
          <div className="space-y-2.5">
            <h3 className="text-sm font-bold text-[#0F172A]">
              Planned vs. Actual Budget Breakdown
            </h3>
            <div className="rounded-xl border border-slate-200 overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold">Category</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Planned Est.</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Actual Spent</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Variance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {EXPENSE_CATEGORIES.map((cat) => {
                    const planned = trip.categoryBudgets[cat] || 0;
                    const actual = categoryActuals[cat] || 0;
                    const diff = planned - actual;
                    return (
                      <tr key={cat}>
                        <td className="py-2 px-3 font-medium text-[#0F172A] flex items-center gap-2">
                          <span
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: CATEGORY_COLORS[cat] }}
                          />
                          {cat}
                        </td>
                        <td className="py-2 px-3 text-right">{formatInr(planned)}</td>
                        <td className="py-2 px-3 text-right font-semibold">
                          {formatInr(actual)}
                        </td>
                        <td
                          className={`py-2 px-3 text-right font-semibold ${
                            diff < 0 ? 'text-red-600' : 'text-[#0D9488]'
                          }`}
                        >
                          {diff >= 0 ? `+${formatInr(diff)} under` : `${formatInr(Math.abs(diff))} over`}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Day-wise Itinerary Snapshot */}
          <div className="space-y-2.5">
            <h3 className="text-sm font-bold text-[#0F172A]">
              Day-by-Day Itinerary Summary
            </h3>
            <div className="space-y-2">
              {trip.itinerary.map((day) => {
                const dayCost = day.activities.reduce(
                  (s, a) => s + a.estimatedCost,
                  0
                );
                return (
                  <div
                    key={day.dayNumber}
                    className="rounded-xl border border-slate-200 p-3 space-y-1.5"
                  >
                    <div className="flex items-center justify-between font-bold text-[#0F172A]">
                      <span>
                        Day {day.dayNumber} · {day.dateLabel} — {day.themeTitle}
                      </span>
                      <span className="text-[#0D9488]">{formatInr(dayCost)} est.</span>
                    </div>
                    {day.activities.length === 0 ? (
                      <p className="text-slate-500">No activities scheduled.</p>
                    ) : (
                      <ul className="space-y-1 text-slate-600">
                        {day.activities.map((act) => (
                          <li key={act.id} className="flex justify-between gap-2">
                            <span>
                              <strong className="text-[#0F172A]">{act.time}</strong> · {act.title} ({act.location})
                            </span>
                            <span className="shrink-0 font-medium">
                              {act.estimatedCost === 0 ? 'Free' : formatInr(act.estimatedCost)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Packing Summary */}
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-[#0F172A]">
              Packing Checklist ({packedCount}/{totalPacking} packed)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {trip.packingList.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200"
                >
                  <CheckCircle2
                    className={`w-3.5 h-3.5 shrink-0 ${
                      item.packed ? 'text-[#0D9488]' : 'text-slate-300'
                    }`}
                  />
                  <span className={item.packed ? 'line-through text-slate-500' : 'text-[#0F172A]'}>
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
