import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  Compass,
  FileText,
  Luggage,
  Plus,
  PlusCircle,
  Sparkles,
  Trash2,
  UserPlus,
  Wallet,
} from 'lucide-react';
import type { PageId, SeasonTag, Trip } from '../types/travel';
import {
  computeTripStats,
  formatInr,
  formatTripAmount,
  SEASONAL_COLLECTIONS,
} from '../data/sampleTravelData';
import { CoverArtwork } from '../components/CoverArtwork';

interface HomePageProps {
  trips: Trip[];
  activeTrip: Trip | null;
  emptyPreview: boolean;
  onToggleEmptyPreview: () => void;
  onSelectTripAndOpen: (tripId: string, targetPage: PageId) => void;
  onOpenCreateTrip: () => void;
  onRequestDeleteTrip: (trip: Trip) => void;
  onNavigate: (page: PageId) => void;
  onOpenSeason: (season: SeasonTag) => void;
  onOpenAddExpenseQuick: () => void;
  onOpenTripSummary: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  trips,
  activeTrip,
  emptyPreview,
  onToggleEmptyPreview,
  onSelectTripAndOpen,
  onOpenCreateTrip,
  onRequestDeleteTrip,
  onNavigate,
  onOpenSeason,
  onOpenAddExpenseQuick,
  onOpenTripSummary,
}) => {
  const showEmpty = emptyPreview || trips.length === 0;
  const activeStats = activeTrip ? computeTripStats(activeTrip) : null;

  return (
    <div className="space-y-8">
      {/* Welcome Strip */}
      <section className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-teal-50 border border-teal-200 text-[#0D9488] text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            Connected Travel Workspace
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
            Good afternoon, Traveller — Where would you like to go next?
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Discover destinations, organize your day-wise schedule, and monitor real-time trip spending in one shared workspace.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleEmptyPreview}
            aria-pressed={emptyPreview}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-xs font-semibold cursor-pointer transition-all active:scale-[0.98] ${
              emptyPreview
                ? 'bg-amber-50 border-amber-300 text-amber-900'
                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <UserPlus className="w-4 h-4" />
            {emptyPreview ? 'Exit Empty State Preview' : 'Toggle New User Empty State'}
          </button>

          <button
            type="button"
            onClick={onOpenCreateTrip}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-semibold shadow-sm cursor-pointer transition-all active:scale-[0.98]"
          >
            <Plus className="w-4 h-4" />
            Plan a Trip
          </button>
        </div>
      </section>

      {showEmpty ? (
        /* New User Empty State */
        <section className="rounded-2xl bg-white border border-dashed border-slate-300 p-10 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-teal-50 border border-teal-200 text-[#0D9488] mx-auto flex items-center justify-center">
            <Luggage className="w-7 h-7" />
          </div>
          <div className="space-y-1.5 max-w-md mx-auto">
            <h2 className="text-xl font-bold text-[#0F172A]">No trips yet</h2>
            <p className="text-sm text-slate-600">
              Start by exploring destinations tailored to your season and budget, or create your first custom trip itinerary.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={onOpenCreateTrip}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-semibold cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              Create Trip
            </button>
            <button
              type="button"
              onClick={() => onNavigate('destinations')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold cursor-pointer"
            >
              <Compass className="w-4 h-4 text-[#0D9488]" />
              Explore Destinations
            </button>
          </div>
        </section>
      ) : (
        <>
          {/* Active Trip Snapshot Banner */}
          {activeTrip && activeStats && (
            <section
              aria-label="Active Trip Snapshot"
              className="rounded-2xl bg-[#0F172A] text-white p-5 sm:p-6 shadow-sm space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#2DD4BF]">
                    Selected Trip Snapshot
                  </span>
                  <h2 className="text-lg sm:text-xl font-bold mt-0.5">
                    {activeTrip.title} · {activeTrip.startDate} – {activeTrip.endDate}
                  </h2>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={onOpenTripSummary}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5 text-[#2DD4BF]" />
                    Trip Summary
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('itinerary')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold cursor-pointer"
                  >
                    <CalendarDays className="w-3.5 h-3.5 text-[#2DD4BF]" />
                    Open Itinerary
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('budget')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-xs font-semibold cursor-pointer"
                  >
                    <Wallet className="w-3.5 h-3.5" />
                    View Budget
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="rounded-xl bg-white/5 border border-white/10 p-3.5">
                  <div className="text-xs text-slate-300">Next / Active Dates</div>
                  <div className="text-base font-bold mt-1">{activeTrip.startDate}</div>
                  <div className="text-[11px] text-slate-400">{activeTrip.durationDays} Days · {activeTrip.scope}</div>
                </div>
                <div className="rounded-xl bg-white/5 border border-white/10 p-3.5">
                  <div className="text-xs text-slate-300">Planned Budget</div>
                  <div className="text-base font-bold mt-1">
                    {formatTripAmount(activeStats.totalBudget, activeTrip)}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Category estimates: {formatInr(activeStats.plannedEstimate)}
                  </div>
                </div>
                <div className="rounded-xl bg-white/5 border border-white/10 p-3.5">
                  <div className="text-xs text-slate-300">Actual Spent</div>
                  <div className="text-base font-bold mt-1">
                    {formatTripAmount(activeStats.actualSpent, activeTrip)}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {activeTrip.expenses.length} recorded expenses
                  </div>
                </div>
                <div className="rounded-xl bg-white/5 border border-white/10 p-3.5">
                  <div className="text-xs text-slate-300">Remaining Budget</div>
                  <div
                    className={`text-base font-bold mt-1 ${
                      activeStats.remainingBudget < 0
                        ? 'text-red-400'
                        : activeStats.isNearOrOverLimit
                          ? 'text-amber-300'
                          : 'text-[#2DD4BF]'
                    }`}
                  >
                    {formatTripAmount(activeStats.remainingBudget, activeTrip)}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {activeStats.percentUsed}% used
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* My Trips Grid */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-[#0F172A]">My Trips</h2>
                <p className="text-xs text-slate-500">
                  Click any trip to inspect its day-wise itinerary and live spending.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {trips.map((trip) => {
                const stats = computeTripStats(trip);
                const barWidth = Math.min(100, Math.max(0, stats.percentUsed));
                const isSelected = activeTrip?.id === trip.id;

                return (
                  <article
                    key={trip.id}
                    className={`rounded-2xl bg-white border overflow-hidden flex flex-col transition-all hover:shadow-md ${
                      isSelected
                        ? 'border-[#0D9488] ring-2 ring-[#0D9488]/20'
                        : 'border-slate-200'
                    }`}
                  >
                    <div className="relative">
                      <CoverArtwork theme={trip.coverTheme} className="w-full h-40" />
                      <div className="absolute top-3 left-3 flex items-center gap-1.5">
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/95 text-[#0F172A] shadow-xs">
                          {trip.scope}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold shadow-xs ${
                            trip.status === 'Completed'
                              ? 'bg-slate-800 text-white'
                              : 'bg-[#0D9488] text-white'
                          }`}
                        >
                          {trip.status}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRequestDeleteTrip(trip)}
                        aria-label={`Delete ${trip.title}`}
                        title="Delete trip"
                        className="absolute top-3 right-3 p-1.5 rounded-lg bg-white/90 hover:bg-red-50 text-slate-600 hover:text-red-600 border border-slate-200 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-1">
                        <div className="text-xs font-medium text-slate-500">
                          {trip.startDate} – {trip.endDate} · {trip.durationDays} Days
                        </div>
                        <h3 className="text-base font-bold text-[#0F172A]">
                          {trip.title}
                        </h3>
                        <p className="text-xs text-slate-600">{trip.destination}</p>
                      </div>

                      {/* Budget Progress */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-600 font-medium">
                            Spent {formatInr(stats.actualSpent)} / {formatInr(stats.totalBudget)}
                          </span>
                          <span
                            className={`font-semibold ${
                              stats.isNearOrOverLimit
                                ? 'text-amber-600'
                                : 'text-[#0D9488]'
                            }`}
                          >
                            {stats.percentUsed}%
                          </span>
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
                            style={{ width: `${barWidth}%` }}
                          />
                        </div>
                        {stats.isNearOrOverLimit && (
                          <div className="flex items-center gap-1 text-[11px] font-medium text-amber-700 pt-0.5">
                            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                            <span>Budget nearly exhausted ({formatInr(stats.remainingBudget)} left)</span>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => onSelectTripAndOpen(trip.id, 'itinerary')}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer active:scale-[0.98]"
                        >
                          Open Itinerary
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onSelectTripAndOpen(trip.id, 'budget')}
                          className="px-3 py-2 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
                        >
                          Budget
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </>
      )}

      {/* Seasonal Inspiration */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-[#0F172A]">Seasonal Inspiration</h2>
            <p className="text-xs text-slate-500">
              Curated sample collections — click a season to explore matching destinations.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('destinations')}
            className="text-xs font-semibold text-[#0D9488] hover:underline cursor-pointer"
          >
            View all destinations →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {SEASONAL_COLLECTIONS.map((col) => (
            <button
              key={col.id}
              type="button"
              onClick={() => onOpenSeason(col.season)}
              className="group text-left rounded-2xl bg-white border border-slate-200 overflow-hidden hover:border-[#0D9488] hover:shadow-md transition-all cursor-pointer active:scale-[0.99]"
            >
              <div className="relative">
                <CoverArtwork theme={col.coverTheme} className="w-full h-32" />
                <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-white/95 text-[#0F172A] text-[11px] font-semibold">
                  {col.season} Collection
                </span>
              </div>
              <div className="p-4 flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-[#0F172A] group-hover:text-[#0D9488]">
                    {col.title}
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">{col.subtitle}</p>
                  <p className="text-[11px] font-medium text-[#0D9488] mt-1.5">
                    {col.samplePlaces}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#0D9488] shrink-0" />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Quick Actions */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-[#0F172A]">Quick Actions</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={onOpenCreateTrip}
            className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-[#0D9488] hover:shadow-sm text-left flex items-center gap-3 cursor-pointer active:scale-[0.98]"
          >
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-[#0D9488] flex items-center justify-center shrink-0">
              <PlusCircle className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-[#0F172A]">Create Trip</div>
              <div className="text-xs text-slate-500">Start a fresh itinerary</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('destinations')}
            className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-[#0D9488] hover:shadow-sm text-left flex items-center gap-3 cursor-pointer active:scale-[0.98]"
          >
            <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center shrink-0">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-[#0F172A]">Explore Destinations</div>
              <div className="text-xs text-slate-500">Filter by budget &amp; season</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('itinerary')}
            className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-[#0D9488] hover:shadow-sm text-left flex items-center gap-3 cursor-pointer active:scale-[0.98]"
          >
            <div className="w-10 h-10 rounded-xl bg-slate-100 text-[#0F172A] flex items-center justify-center shrink-0">
              <CalendarDays className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-[#0F172A]">Open Itinerary</div>
              <div className="text-xs text-slate-500">Edit day-wise activities</div>
            </div>
          </button>

          <button
            type="button"
            onClick={onOpenAddExpenseQuick}
            className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-[#0D9488] hover:shadow-sm text-left flex items-center gap-3 cursor-pointer active:scale-[0.98]"
          >
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-[#0F172A]">Add Expense</div>
              <div className="text-xs text-slate-500">Log &amp; track spending</div>
            </div>
          </button>
        </div>
      </section>
    </div>
  );
};
