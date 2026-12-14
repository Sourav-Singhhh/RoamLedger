import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CalendarDays,
  ChevronRight,
  Clock,
  Edit2,
  FileText,
  MapPin,
  Plus,
  Shirt,
  Trash2,
  Wallet,
  X,
} from 'lucide-react';
import type { ActivityItem, PageId, Trip } from '../types/travel';
import { formatInr, formatTripAmount } from '../data/sampleTravelData';
import { ConfirmDeleteModal } from '../components/SharedModals';

interface ItineraryPageProps {
  trip: Trip | null;
  selectedDayNumber: number;
  onSelectDay: (dayNum: number) => void;
  onNavigate: (page: PageId) => void;
  onSaveActivity: (tripId: string, dayNum: number, activity: ActivityItem, isEdit: boolean) => void;
  onDeleteActivity: (tripId: string, dayNum: number, activityId: string) => void;
  onMoveActivity: (tripId: string, dayNum: number, index: number, direction: -1 | 1) => void;
  onAddDay: (tripId: string) => void;
  onUpdateTripNotes: (tripId: string, notes: string) => void;
  onOpenTripSummary: () => void;
}

const ACTIVITY_CATEGORIES: ActivityItem['category'][] = [
  'Sightseeing',
  'Food & Cafe',
  'Transit',
  'Adventure',
  'Culture',
  'Relax',
];

export const ItineraryPage: React.FC<ItineraryPageProps> = ({
  trip,
  selectedDayNumber,
  onSelectDay,
  onNavigate,
  onSaveActivity,
  onDeleteActivity,
  onMoveActivity,
  onAddDay,
  onUpdateTripNotes,
  onOpenTripSummary,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState<ActivityItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ActivityItem | null>(null);

  const [time, setTime] = useState('10:00');
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState<ActivityItem['category']>('Sightseeing');
  const [estimatedCost, setEstimatedCost] = useState<number>(500);
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');

  if (!trip) {
    return (
      <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center space-y-3">
        <CalendarDays className="w-10 h-10 text-slate-300 mx-auto" />
        <h2 className="text-lg font-bold text-[#0F172A]">No trip selected</h2>
        <p className="text-xs text-slate-600">
          Create or select a trip from Home to plan its day-wise itinerary.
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

  const dayTotal = currentDay
    ? currentDay.activities.reduce((s, a) => s + a.estimatedCost, 0)
    : 0;
  const totalItineraryEst = trip.itinerary.reduce(
    (sum, d) => sum + d.activities.reduce((s, a) => s + a.estimatedCost, 0),
    0
  );

  const openAddModal = () => {
    setEditingActivity(null);
    setTime('10:30');
    setTitle('');
    setLocation('');
    setCategory('Sightseeing');
    setEstimatedCost(500);
    setNotes('');
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (act: ActivityItem) => {
    setEditingActivity(act);
    setTime(act.time);
    setTitle(act.title);
    setLocation(act.location);
    setCategory(act.category);
    setEstimatedCost(act.estimatedCost);
    setNotes(act.notes ?? '');
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !location.trim()) {
      setFormError('Please provide both an activity title and location.');
      return;
    }
    const payload: ActivityItem = {
      id: editingActivity ? editingActivity.id : `act-${Date.now()}`,
      time: time.trim() || '10:00',
      title: title.trim(),
      location: location.trim(),
      category,
      estimatedCost: Math.max(0, Number(estimatedCost) || 0),
      notes: notes.trim() || undefined,
    };
    onSaveActivity(trip.id, currentDay.dayNumber, payload, Boolean(editingActivity));
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-xs text-slate-500">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="hover:text-[#0D9488] cursor-pointer"
        >
          Home
        </button>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="font-semibold text-[#0F172A]">Itinerary Planner</span>
      </nav>

      {/* Top Trip Context Bar */}
      <section className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-0.5 rounded-full bg-teal-50 text-[#0D9488] border border-teal-200 text-[11px] font-semibold">
              {trip.scope} · {trip.currencyCode}
            </span>
            <span className="text-xs text-slate-500 font-medium">
              {trip.startDate} – {trip.endDate}
            </span>
          </div>
          <h1 className="text-xl font-bold text-[#0F172A] mt-1">{trip.title}</h1>
          <p className="text-xs text-slate-600">{trip.destination}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenTripSummary}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-[#0F172A] cursor-pointer"
          >
            <FileText className="w-4 h-4 text-[#0D9488]" />
            Trip Summary
          </button>
          <button
            type="button"
            onClick={() => onNavigate('budget')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-[#0F172A] cursor-pointer"
          >
            <Wallet className="w-4 h-4 text-[#0D9488]" />
            Budget &amp; Expenses
          </button>
          <button
            type="button"
            onClick={() => onNavigate('outfits')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-[#0F172A] cursor-pointer"
          >
            <Shirt className="w-4 h-4 text-[#0D9488]" />
            Outfit Planner
          </button>
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Activity
          </button>
        </div>
      </section>

      {/* 3-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Day Selector */}
        <aside className="lg:col-span-3 lg:sticky lg:top-20 rounded-2xl bg-white border border-slate-200 p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Trip Days ({trip.itinerary.length})
            </h2>
            <button
              type="button"
              onClick={() => onAddDay(trip.id)}
              className="text-xs font-semibold text-[#0D9488] hover:underline cursor-pointer"
            >
              + Add Day
            </button>
          </div>

          <div className="grid grid-cols-3 lg:grid-cols-1 gap-2">
            {trip.itinerary.map((day) => {
              const active = currentDay?.dayNumber === day.dayNumber;
              return (
                <button
                  key={day.dayNumber}
                  type="button"
                  onClick={() => onSelectDay(day.dayNumber)}
                  aria-current={active ? 'true' : undefined}
                  className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
                    active
                      ? 'bg-[#0F172A] text-white border-[#0F172A] shadow-xs'
                      : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-bold">Day {day.dayNumber}</span>
                    <span
                      className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${
                        active
                          ? 'bg-[#0D9488] text-white'
                          : 'bg-white text-slate-600 border border-slate-200'
                      }`}
                    >
                      {day.activities.length}
                    </span>
                  </div>
                  <div
                    className={`text-[11px] truncate mt-0.5 ${
                      active ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    {day.dateLabel}
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Center: Chronological Activity Timeline */}
        <section className="lg:col-span-6 space-y-3">
          {currentDay && (
            <>
              <div className="rounded-2xl bg-white border border-slate-200 px-4 py-3 flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-semibold text-[#0D9488] uppercase">
                    Day {currentDay.dayNumber} · {currentDay.dateLabel}
                  </span>
                  <h2 className="text-base font-bold text-[#0F172A]">
                    {currentDay.themeTitle}
                  </h2>
                </div>
                <span className="text-xs font-semibold text-slate-600">
                  {currentDay.activities.length} activities
                </span>
              </div>

              {currentDay.activities.length === 0 ? (
                <div className="rounded-2xl bg-white border border-dashed border-slate-300 p-8 text-center space-y-2">
                  <p className="text-sm font-semibold text-[#0F172A]">
                    No activities planned for Day {currentDay.dayNumber} yet
                  </p>
                  <p className="text-xs text-slate-500">
                    Add sightseeing spots, transit legs, or meal stops to build your schedule.
                  </p>
                  <button
                    type="button"
                    onClick={openAddModal}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0D9488] text-white text-xs font-semibold cursor-pointer mt-1"
                  >
                    <Plus className="w-4 h-4" />
                    Add Activity to Day {currentDay.dayNumber}
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {currentDay.activities.map((act, idx) => (
                    <article
                      key={act.id}
                      className="rounded-2xl bg-white border border-slate-200 p-4 hover:border-[#0D9488]/60 transition-all shadow-2xs"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1.5 min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-100 text-[#0F172A] text-xs font-bold">
                              <Clock className="w-3 h-3 text-[#0D9488]" />
                              {act.time}
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-teal-50 text-[#0D9488] border border-teal-200 text-[11px] font-semibold">
                              {act.category}
                            </span>
                          </div>
                          <h3 className="text-sm sm:text-base font-bold text-[#0F172A]">
                            {act.title}
                          </h3>
                          <div className="flex items-center gap-1 text-xs text-slate-600">
                            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span>{act.location}</span>
                          </div>
                          {act.notes && (
                            <p className="text-xs text-slate-500 bg-slate-50 rounded-lg px-2.5 py-1.5 border border-slate-100">
                              {act.notes}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-col items-end gap-2 shrink-0">
                          <span className="text-sm font-bold text-[#0F172A]">
                            {act.estimatedCost === 0 ? 'Free' : formatInr(act.estimatedCost)}
                          </span>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() =>
                                onMoveActivity(trip.id, currentDay.dayNumber, idx, -1)
                              }
                              aria-label={`Move ${act.title} up`}
                              title="Move up"
                              className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === currentDay.activities.length - 1}
                              onClick={() =>
                                onMoveActivity(trip.id, currentDay.dayNumber, idx, 1)
                              }
                              aria-label={`Move ${act.title} down`}
                              title="Move down"
                              className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditModal(act)}
                              aria-label={`Edit ${act.title}`}
                              title="Edit activity"
                              className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(act)}
                              aria-label={`Delete ${act.title}`}
                              title="Delete activity"
                              className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}
        </section>

        {/* Right: Daily Cost Summary, Notes & Quick Add */}
        <aside className="lg:col-span-3 space-y-4">
          <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3 shadow-xs">
            <h2 className="text-sm font-bold text-[#0F172A]">Daily Cost Summary</h2>
            <div className="p-3 rounded-xl bg-teal-50 border border-teal-200">
              <div className="text-xs text-teal-800">
                Day {currentDay?.dayNumber} Estimated Total
              </div>
              <div className="text-xl font-bold text-[#0F172A] mt-0.5">
                {formatTripAmount(dayTotal, trip)}
              </div>
            </div>
            <div className="flex justify-between text-xs text-slate-600 pt-1">
              <span>All Days Itinerary Est.</span>
              <strong className="text-[#0F172A]">{formatInr(totalItineraryEst)}</strong>
            </div>
            <button
              type="button"
              onClick={openAddModal}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Activity to Day {currentDay?.dayNumber}
            </button>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-2 shadow-xs">
            <label
              htmlFor="trip-notes-editor"
              className="text-sm font-bold text-[#0F172A] block"
            >
              Trip Notes
            </label>
            <textarea
              id="trip-notes-editor"
              rows={4}
              value={trip.tripNotes}
              onChange={(e) => onUpdateTripNotes(trip.id, e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-700 leading-relaxed"
            />
          </div>
        </aside>
      </div>

      {/* Add / Edit Activity Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={editingActivity ? 'Edit Activity' : 'Add Activity'}
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0F172A]">
                {editingActivity
                  ? 'Edit Activity'
                  : `Add Activity · Day ${currentDay?.dayNumber}`}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close activity modal"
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
                  Activity Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Sunset Cruise on Mandovi River"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Time</label>
                  <input
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as ActivityItem['category'])
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    {ACTIVITY_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Location
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g., Panjim Jetty"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Est. Cost (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={50}
                    value={estimatedCost}
                    onChange={(e) => setEstimatedCost(Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Notes (Optional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Booking reference, dress code, or timing tips..."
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
                  Save Activity
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        title="Remove Activity"
        message={`Are you sure you want to remove "${deleteTarget?.title}" from Day ${currentDay?.dayNumber}?`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget && currentDay) {
            onDeleteActivity(trip.id, currentDay.dayNumber, deleteTarget.id);
          }
          setDeleteTarget(null);
        }}
      />
    </div>
  );
};
