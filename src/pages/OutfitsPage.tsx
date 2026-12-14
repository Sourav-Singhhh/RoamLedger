import React, { useState } from 'react';
import {
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronRight,
  CloudSun,
  Luggage,
  Plus,
  Shirt,
  Sparkles,
} from 'lucide-react';
import type { OutfitSuggestion, PackingItem, PageId, Trip } from '../types/travel';
import { OUTFIT_SUGGESTIONS } from '../data/sampleTravelData';

interface OutfitsPageProps {
  trip: Trip | null;
  selectedDayNumber: number;
  onSelectDay: (dayNum: number) => void;
  onNavigate: (page: PageId) => void;
  onAssignOutfitToDay: (tripId: string, dayNum: number, outfit: OutfitSuggestion) => void;
  onAddOutfitToPacking: (tripId: string, outfit: OutfitSuggestion) => void;
  onTogglePackingItem: (tripId: string, itemId: string) => void;
  onAddCustomPackingItem: (
    tripId: string,
    label: string,
    group: PackingItem['group']
  ) => void;
}

const PACKING_GROUPS: PackingItem['group'][] = [
  'Clothing',
  'Footwear',
  'Accessories',
  'Essentials',
];

export const OutfitsPage: React.FC<OutfitsPageProps> = ({
  trip,
  selectedDayNumber,
  onSelectDay,
  onNavigate,
  onAssignOutfitToDay,
  onAddOutfitToPacking,
  onTogglePackingItem,
  onAddCustomPackingItem,
}) => {
  const [customItem, setCustomItem] = useState('');
  const [customGroup, setCustomGroup] = useState<PackingItem['group']>('Essentials');

  if (!trip) {
    return (
      <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center space-y-3">
        <Shirt className="w-10 h-10 text-slate-300 mx-auto" />
        <h2 className="text-lg font-bold text-[#0F172A]">No trip selected</h2>
        <p className="text-xs text-slate-600">
          Select a trip from Home to plan outfits and manage your packing checklist.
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

  const currentDay =
    trip.itinerary.find((d) => d.dayNumber === selectedDayNumber) ??
    trip.itinerary[0];
  const packedCount = trip.packingList.filter((p) => p.packed).length;
  const totalCount = trip.packingList.length;
  const packingPct = totalCount > 0 ? Math.round((packedCount / totalCount) * 100) : 0;

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customItem.trim()) return;
    onAddCustomPackingItem(trip.id, customItem.trim(), customGroup);
    setCustomItem('');
  };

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
            <span className="font-semibold text-[#0F172A]">Outfit Planner</span>
          </nav>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold text-[#0F172A]">Outfit &amp; Packing Planner</h1>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-[11px] font-semibold">
              <Sparkles className="w-3 h-3 text-amber-600" />
              Proposed Prototype Extension • Sample Weather Guidance
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('itinerary')}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-[#0F172A] cursor-pointer"
        >
          <CalendarDays className="w-4 h-4 text-[#0D9488]" />
          Back to Itinerary
        </button>
      </div>

      {/* Top Context Strip */}
      <section className="rounded-2xl bg-white border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
        <div>
          <div className="text-xs text-slate-500">
            {trip.title} · {trip.startDate} – {trip.endDate}
          </div>
          <div className="text-sm font-bold text-[#0F172A] mt-0.5">
            {trip.destination}
          </div>
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-sky-50 border border-sky-200 text-xs font-medium text-sky-900">
          <CloudSun className="w-4 h-4 text-sky-600 shrink-0" />
          <span>{trip.weatherLabel}</span>
        </div>
      </section>

      {/* Main Split: Day Tabs + Activity Outfit Cards (Left) | Packing Checklist (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 space-y-4">
          {/* Day Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {trip.itinerary.map((day) => {
              const active = currentDay?.dayNumber === day.dayNumber;
              const assignedOutfit = OUTFIT_SUGGESTIONS.find(
                (o) => o.id === day.assignedOutfitId
              );
              return (
                <button
                  key={day.dayNumber}
                  type="button"
                  onClick={() => onSelectDay(day.dayNumber)}
                  aria-current={active ? 'true' : undefined}
                  className={`px-3.5 py-2 rounded-xl border text-left cursor-pointer transition-all ${
                    active
                      ? 'bg-[#0F172A] text-white border-[#0F172A] shadow-xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="text-xs font-bold flex items-center gap-1.5">
                    <span>Day {day.dayNumber}</span>
                    {assignedOutfit && (
                      <CheckCircle2
                        className={`w-3.5 h-3.5 ${
                          active ? 'text-[#2DD4BF]' : 'text-[#0D9488]'
                        }`}
                      />
                    )}
                  </div>
                  <div
                    className={`text-[10px] mt-0.5 ${
                      active ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    {assignedOutfit
                      ? assignedOutfit.activityType
                      : 'No outfit assigned'}
                  </div>
                </button>
              );
            })}
          </div>

          {/* 2-Column Activity Outfit Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {OUTFIT_SUGGESTIONS.map((outfit) => {
              const isAssignedHere = currentDay?.assignedOutfitId === outfit.id;

              return (
                <article
                  key={outfit.id}
                  className={`rounded-2xl bg-white border overflow-hidden flex flex-col justify-between transition-all ${
                    isAssignedHere
                      ? 'border-[#0D9488] ring-2 ring-[#0D9488]/20'
                      : 'border-slate-200 hover:shadow-sm'
                  }`}
                >
                  <div>
                    <div
                      className="px-4 py-3 border-b border-slate-100 flex items-center justify-between"
                      style={{ backgroundColor: `${outfit.accentColor}12` }}
                    >
                      <span
                        className="text-xs font-bold uppercase tracking-wide"
                        style={{ color: outfit.accentColor }}
                      >
                        {outfit.activityType}
                      </span>
                      <span className="text-[11px] font-medium text-slate-600">
                        {outfit.weatherMatch}
                      </span>
                    </div>

                    <div className="p-4 space-y-2.5">
                      <h3 className="text-sm font-bold text-[#0F172A]">
                        {outfit.title}
                      </h3>
                      <ul className="space-y-1.5 text-xs text-slate-600">
                        {outfit.items.map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <span
                              className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0"
                              style={{ backgroundColor: outfit.accentColor }}
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="px-4 pb-4 pt-2 flex gap-2">
                    <button
                      type="button"
                      onClick={() => onAddOutfitToPacking(trip.id, outfit)}
                      className="flex-1 py-2 px-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                    >
                      + Add to Packing
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        currentDay &&
                        onAssignOutfitToDay(trip.id, currentDay.dayNumber, outfit)
                      }
                      className={`flex-1 inline-flex items-center justify-center gap-1 py-2 px-2.5 rounded-xl text-xs font-semibold cursor-pointer ${
                        isAssignedHere
                          ? 'bg-[#0F172A] text-white'
                          : 'bg-[#0D9488] hover:bg-[#0F766E] text-white'
                      }`}
                    >
                      {isAssignedHere ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#2DD4BF]" />
                          Assigned Day {currentDay?.dayNumber}
                        </>
                      ) : (
                        `Use for Day ${currentDay?.dayNumber}`
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Right: Interactive Packing Checklist */}
        <aside className="lg:col-span-4 rounded-2xl bg-white border border-slate-200 p-5 shadow-2xs space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-1.5">
                <Luggage className="w-4 h-4 text-[#0D9488]" />
                Packing Checklist
              </h2>
              <span className="text-xs font-bold text-[#0D9488]">
                {packedCount} of {totalCount} packed
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#0D9488] transition-all"
                style={{ width: `${packingPct}%` }}
              />
            </div>
          </div>

          <form onSubmit={handleAddCustom} className="flex gap-1.5 text-xs">
            <input
              type="text"
              value={customItem}
              onChange={(e) => setCustomItem(e.target.value)}
              placeholder="Add custom item..."
              aria-label="Custom packing item"
              className="flex-1 min-w-0 px-2.5 py-2 rounded-xl border border-slate-300 text-xs"
            />
            <select
              value={customGroup}
              onChange={(e) => setCustomGroup(e.target.value as PackingItem['group'])}
              aria-label="Packing category"
              className="px-2 py-2 rounded-xl border border-slate-300 bg-white text-xs"
            >
              {PACKING_GROUPS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
            <button
              type="submit"
              aria-label="Add packing item"
              className="px-2.5 py-2 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          </form>

          <div className="space-y-4 max-h-[460px] overflow-y-auto custom-scroll pr-1">
            {PACKING_GROUPS.map((group) => {
              const items = trip.packingList.filter((p) => p.group === group);
              if (items.length === 0) return null;
              return (
                <div key={group} className="space-y-1.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    {group} ({items.filter((i) => i.packed).length}/{items.length})
                  </div>
                  <div className="space-y-1">
                    {items.map((item) => (
                      <label
                        key={item.id}
                        className={`flex items-center gap-2.5 p-2 rounded-xl border text-xs cursor-pointer transition-colors ${
                          item.packed
                            ? 'bg-teal-50/50 border-teal-200 text-slate-500 line-through'
                            : 'bg-slate-50 border-slate-200 text-[#0F172A] hover:bg-white'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={item.packed}
                          onChange={() => onTogglePackingItem(trip.id, item.id)}
                          className="w-4 h-4 accent-[#0D9488] rounded"
                        />
                        <span>{item.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
};
