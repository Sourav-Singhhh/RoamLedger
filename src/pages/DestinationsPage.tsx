import React, { useMemo, useState } from 'react';
import {
  Check,
  ChevronRight,
  Clock,
  Compass,
  FilterX,
  MapPin,
  Plus,
  Scale,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import type {
  Destination,
  InterestTag,
  PageId,
  SeasonTag,
  TripScope,
} from '../types/travel';
import { formatInr, SAMPLE_DESTINATIONS } from '../data/sampleTravelData';
import { CoverArtwork } from '../components/CoverArtwork';

interface DestinationsPageProps {
  initialSeason: SeasonTag | 'ALL';
  onClearInitialSeason: () => void;
  onNavigate: (page: PageId) => void;
  onAddToTrip: (dest: Destination) => void;
}

const INTERESTS: InterestTag[] = ['Beach', 'Adventure', 'Heritage', 'Nature', 'City'];
const SEASONS: Array<SeasonTag | 'ALL'> = ['ALL', 'Monsoon', 'Winter', 'Summer', 'Autumn'];

export const DestinationsPage: React.FC<DestinationsPageProps> = ({
  initialSeason,
  onNavigate,
  onAddToTrip,
}) => {
  const [scope, setScope] = useState<'ALL' | TripScope>('ALL');
  const [selectedInterests, setSelectedInterests] = useState<InterestTag[]>([]);
  const [season, setSeason] = useState<'ALL' | SeasonTag>(initialSeason);
  const [durationFilter, setDurationFilter] = useState<'ALL' | 'SHORT' | 'MEDIUM' | 'LONG'>('ALL');
  const [maxBudget, setMaxBudget] = useState<number>(150000);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [detailDest, setDetailDest] = useState<Destination | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);

  const filtered = useMemo(() => {
    return SAMPLE_DESTINATIONS.filter((d) => {
      if (scope !== 'ALL' && d.scope !== scope) return false;
      if (season !== 'ALL' && !d.suitableSeasons.includes(season)) return false;
      if (
        selectedInterests.length > 0 &&
        !selectedInterests.some((tag) => d.interests.includes(tag))
      ) {
        return false;
      }
      if (durationFilter === 'SHORT' && d.idealDurationDays > 3) return false;
      if (
        durationFilter === 'MEDIUM' &&
        (d.idealDurationDays < 4 || d.idealDurationDays > 6)
      ) {
        return false;
      }
      if (durationFilter === 'LONG' && d.idealDurationDays < 7) return false;
      if (d.estimatedCostInr > maxBudget) return false;
      return true;
    });
  }, [scope, season, selectedInterests, durationFilter, maxBudget]);

  const toggleInterest = (tag: InterestTag) => {
    setSelectedInterests((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const clearAll = () => {
    setScope('ALL');
    setSelectedInterests([]);
    setSeason('ALL');
    setDurationFilter('ALL');
    setMaxBudget(150000);
  };

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((i) => i !== id);
      if (prev.length >= 3) return prev;
      return [...prev, id];
    });
  };

  const comparedDestinations = SAMPLE_DESTINATIONS.filter((d) =>
    compareIds.includes(d.id)
  );

  const filterPanelBody = (
    <div className="space-y-5 text-xs">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-[#0F172A] flex items-center gap-1.5">
          <SlidersHorizontal className="w-4 h-4 text-[#0D9488]" />
          Preference Filters
        </h2>
        <button
          type="button"
          onClick={clearAll}
          className="text-xs font-semibold text-[#0D9488] hover:underline cursor-pointer"
        >
          Clear all
        </button>
      </div>

      {/* Scope */}
      <div className="space-y-2">
        <span className="font-semibold text-slate-700 block">Region Scope</span>
        <div className="grid grid-cols-3 gap-1.5">
          {(['ALL', 'Domestic', 'International'] as const).map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => setScope(opt)}
              aria-pressed={scope === opt}
              className={`py-1.5 px-2 rounded-lg border font-semibold cursor-pointer ${
                scope === opt
                  ? 'bg-[#0F172A] text-white border-[#0F172A]'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {opt === 'ALL' ? 'All' : opt}
            </button>
          ))}
        </div>
      </div>

      {/* Interests */}
      <div className="space-y-2">
        <span className="font-semibold text-slate-700 block">Interests</span>
        <div className="flex flex-wrap gap-1.5">
          {INTERESTS.map((tag) => {
            const active = selectedInterests.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                onClick={() => toggleInterest(tag)}
                aria-pressed={active}
                className={`px-2.5 py-1 rounded-full border font-medium cursor-pointer ${
                  active
                    ? 'bg-[#0D9488] text-white border-[#0D9488]'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>
      </div>

      {/* Season */}
      <div className="space-y-2">
        <label htmlFor="dest-season-select" className="font-semibold text-slate-700 block">
          Best Season
        </label>
        <select
          id="dest-season-select"
          value={season}
          onChange={(e) => setSeason(e.target.value as SeasonTag | 'ALL')}
          className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-medium text-slate-800"
        >
          {SEASONS.map((s) => (
            <option key={s} value={s}>
              {s === 'ALL' ? 'Any Season' : s}
            </option>
          ))}
        </select>
      </div>

      {/* Duration */}
      <div className="space-y-2">
        <label htmlFor="dest-duration-select" className="font-semibold text-slate-700 block">
          Trip Duration
        </label>
        <select
          id="dest-duration-select"
          value={durationFilter}
          onChange={(e) =>
            setDurationFilter(e.target.value as 'ALL' | 'SHORT' | 'MEDIUM' | 'LONG')
          }
          className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-medium text-slate-800"
        >
          <option value="ALL">Any Duration</option>
          <option value="SHORT">Weekend (2–3 Days)</option>
          <option value="MEDIUM">Classic (4–6 Days)</option>
          <option value="LONG">Extended (7+ Days)</option>
        </select>
      </div>

      {/* Budget Range */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label htmlFor="dest-budget-slider" className="font-semibold text-slate-700">
            Max Est. Budget
          </label>
          <span className="font-bold text-[#0D9488]">{formatInr(maxBudget)}</span>
        </div>
        <input
          id="dest-budget-slider"
          type="range"
          min={15000}
          max={150000}
          step={5000}
          value={maxBudget}
          onChange={(e) => setMaxBudget(Number(e.target.value))}
          className="w-full accent-[#0D9488]"
        />
        <div className="flex justify-between text-[11px] text-slate-400">
          <span>₹15,000</span>
          <span>₹1,50,000</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6 pb-16">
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
            <span className="font-semibold text-[#0F172A]">Destinations</span>
          </nav>
          <h1 className="text-2xl font-bold text-[#0F172A]">Destination Planner</h1>
          <p className="text-xs sm:text-sm text-slate-600">
            Compare sample destinations against your interests, season, and budget—then add one directly to your trips.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setMobileFiltersOpen((v) => !v)}
          className="lg:hidden inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-[#0F172A] cursor-pointer"
        >
          <SlidersHorizontal className="w-4 h-4 text-[#0D9488]" />
          {mobileFiltersOpen ? 'Hide Filters' : 'Show Filters'}
        </button>
      </div>

      {mobileFiltersOpen && (
        <div className="lg:hidden rounded-2xl bg-white border border-slate-200 p-4">
          {filterPanelBody}
        </div>
      )}

      {/* Main Split: Sticky Left Filters + Destination Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="hidden lg:block lg:col-span-3 sticky top-20 rounded-2xl bg-white border border-slate-200 p-5 shadow-xs">
          {filterPanelBody}
        </aside>

        <div className="lg:col-span-9 space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-600">
            <span>
              Showing <strong className="text-[#0F172A]">{filtered.length}</strong> of{' '}
              {SAMPLE_DESTINATIONS.length} sample destinations
              {season !== 'ALL' && (
                <span className="ml-2 px-2 py-0.5 rounded-full bg-teal-50 text-[#0D9488] font-semibold border border-teal-200">
                  Season: {season}
                </span>
              )}
            </span>
          </div>

          {filtered.length === 0 ? (
            /* Clear No-Results State */
            <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center space-y-3">
              <Compass className="w-10 h-10 text-slate-300 mx-auto" />
              <h2 className="text-base font-bold text-[#0F172A]">
                No destinations match these filters
              </h2>
              <p className="text-xs text-slate-600 max-w-md mx-auto">
                Try widening your maximum budget slider or removing one of the season/interest filters.
              </p>
              <div className="flex justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setMaxBudget(150000)}
                  className="px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold cursor-pointer"
                >
                  Widen Budget to ₹1.5L
                </button>
                <button
                  type="button"
                  onClick={clearAll}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0D9488] text-white text-xs font-semibold cursor-pointer"
                >
                  <FilterX className="w-3.5 h-3.5" />
                  Clear All Filters
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {filtered.map((dest) => {
                const isCompared = compareIds.includes(dest.id);
                return (
                  <article
                    key={dest.id}
                    className="rounded-2xl bg-white border border-slate-200 overflow-hidden flex flex-col hover:shadow-md transition-shadow"
                  >
                    <div className="relative">
                      <CoverArtwork theme={dest.coverTheme} className="w-full h-40" />
                      <div className="absolute top-3 left-3 flex gap-1.5">
                        <span className="px-2.5 py-0.5 rounded-full bg-white/95 text-[#0F172A] text-[11px] font-semibold">
                          {dest.scope}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-[#0F172A]/85 text-white text-[11px] font-semibold">
                          {dest.suitableSeasons[0]}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleCompare(dest.id)}
                        disabled={!isCompared && compareIds.length >= 3}
                        className={`absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer disabled:opacity-50 ${
                          isCompared
                            ? 'bg-[#0D9488] text-white border-[#0D9488]'
                            : 'bg-white/95 text-slate-700 border-slate-200 hover:bg-white'
                        }`}
                      >
                        {isCompared ? <Check className="w-3 h-3" /> : <Scale className="w-3 h-3" />}
                        {isCompared ? 'Compared' : 'Compare'}
                      </button>
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs text-slate-500">
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-[#0D9488]" />
                            {dest.region}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            {dest.idealDurationDays}d
                          </span>
                        </div>
                        <h3 className="text-base font-bold text-[#0F172A]">{dest.name}</h3>
                        <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                          {dest.shortDescription}
                        </p>
                        <div className="flex flex-wrap gap-1 pt-1">
                          {dest.interests.map((tag) => (
                            <span
                              key={tag}
                              className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-semibold"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-100 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-slate-500">Est. Trip Cost</span>
                          <span className="text-sm font-bold text-[#0F172A]">
                            {formatInr(dest.estimatedCostInr)}
                          </span>
                        </div>

                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setDetailDest(dest)}
                            className="flex-1 py-2 px-3 rounded-xl border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                          >
                            View Details
                          </button>
                          <button
                            type="button"
                            onClick={() => onAddToTrip(dest)}
                            className="flex-1 inline-flex items-center justify-center gap-1 py-2 px-3 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-semibold cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            Add to Trip
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Sticky Bottom Compare Tray */}
      {comparedDestinations.length > 0 && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-2xl rounded-2xl bg-[#0F172A] text-white px-4 py-3 shadow-2xl border border-slate-700 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap text-xs">
            <Scale className="w-4 h-4 text-[#2DD4BF]" />
            <span className="font-semibold">
              Compare ({comparedDestinations.length}/3):
            </span>
            {comparedDestinations.map((d) => (
              <span
                key={d.id}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/10 text-[11px]"
              >
                {d.name.split('&')[0].trim()}
                <button
                  type="button"
                  onClick={() => toggleCompare(d.id)}
                  aria-label={`Remove ${d.name} from compare`}
                  className="hover:text-red-300 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCompareIds([])}
              className="text-xs text-slate-300 hover:text-white cursor-pointer"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => setCompareOpen(true)}
              className="px-3.5 py-1.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-semibold cursor-pointer"
            >
              Compare Side-by-Side
            </button>
          </div>
        </div>
      )}

      {/* Destination Details Modal */}
      {detailDest && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${detailDest.name} details`}
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="relative">
              <CoverArtwork theme={detailDest.coverTheme} className="w-full h-44" />
              <button
                type="button"
                onClick={() => setDetailDest(null)}
                aria-label="Close destination details"
                className="absolute top-3 right-3 p-1.5 rounded-xl bg-white/95 text-[#0F172A] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-4 text-sm">
              <div>
                <div className="text-xs font-semibold text-[#0D9488]">
                  {detailDest.region} · {detailDest.scope}
                </div>
                <h2 className="text-xl font-bold text-[#0F172A] mt-0.5">
                  {detailDest.name}
                </h2>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  {detailDest.shortDescription}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2 text-xs">
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-slate-500">Est. Cost</div>
                  <div className="font-bold text-[#0F172A] mt-0.5">
                    {formatInr(detailDest.estimatedCostInr)}
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-slate-500">Ideal Stay</div>
                  <div className="font-bold text-[#0F172A] mt-0.5">
                    {detailDest.idealDurationDays} Days
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-slate-500">Best Season</div>
                  <div className="font-bold text-[#0F172A] mt-0.5">
                    {detailDest.suitableSeasons.join(', ')}
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold text-[#0F172A] mb-1.5">
                  Top Highlights
                </h3>
                <ul className="grid grid-cols-2 gap-1.5 text-xs text-slate-700">
                  {detailDest.highlights.map((h) => (
                    <li
                      key={h}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200"
                    >
                      {h}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDetailDest(null)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const chosen = detailDest;
                    setDetailDest(null);
                    onAddToTrip(chosen);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Add to Trip
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Side-by-Side Comparison Modal */}
      {compareOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Destination Comparison"
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-3xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
                <Scale className="w-5 h-5 text-[#0D9488]" />
                Compare Destinations
              </h2>
              <button
                type="button"
                onClick={() => setCompareOpen(false)}
                aria-label="Close comparison"
                className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-x-auto">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {comparedDestinations.map((d) => (
                  <div
                    key={d.id}
                    className="rounded-xl border border-slate-200 overflow-hidden flex flex-col"
                  >
                    <CoverArtwork theme={d.coverTheme} className="w-full h-24" />
                    <div className="p-3.5 space-y-2 text-xs flex-1 flex flex-col justify-between">
                      <div className="space-y-1.5">
                        <h3 className="font-bold text-sm text-[#0F172A]">{d.name}</h3>
                        <div className="flex justify-between py-1 border-b border-slate-100">
                          <span className="text-slate-500">Est. Cost</span>
                          <strong className="text-[#0D9488]">
                            {formatInr(d.estimatedCostInr)}
                          </strong>
                        </div>
                        <div className="flex justify-between py-1 border-b border-slate-100">
                          <span className="text-slate-500">Duration</span>
                          <strong>{d.idealDurationDays} Days</strong>
                        </div>
                        <div className="flex justify-between py-1 border-b border-slate-100">
                          <span className="text-slate-500">Style</span>
                          <strong className="text-right">{d.travelStyle}</strong>
                        </div>
                        <div className="flex justify-between py-1">
                          <span className="text-slate-500">Seasons</span>
                          <strong>{d.suitableSeasons.join(', ')}</strong>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setCompareOpen(false);
                          onAddToTrip(d);
                        }}
                        className="w-full py-2 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-semibold cursor-pointer mt-2"
                      >
                        Add to Trip
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
