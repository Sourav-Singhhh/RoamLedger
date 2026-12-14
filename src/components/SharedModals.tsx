import React, { useState } from 'react';
import {
  AlertTriangle,
  CalendarPlus,
  CheckCircle2,
  Compass,
  Info,
  Lock,
  RotateCcw,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import type { CoverTheme, DemoUser, Destination, Trip, TripScope } from '../types/travel';

interface CreateTripModalProps {
  open: boolean;
  prefillDestination?: Destination | null;
  onClose: () => void;
  onCreate: (trip: Trip) => void;
}

export const CreateTripModal: React.FC<CreateTripModalProps> = ({
  open,
  prefillDestination,
  onClose,
  onCreate,
}) => {
  const [title, setTitle] = useState(
    prefillDestination ? `${prefillDestination.name.split('&')[0].trim()} Getaway` : ''
  );
  const [destination, setDestination] = useState(prefillDestination?.name ?? '');
  const region = prefillDestination?.region ?? '';
  const [scope, setScope] = useState<TripScope>(
    prefillDestination?.scope ?? 'Domestic'
  );
  const [durationDays, setDurationDays] = useState<number>(
    prefillDestination?.idealDurationDays ?? 3
  );
  const [budget, setBudget] = useState<number>(
    prefillDestination?.estimatedCostInr ?? 30000
  );
  const [startDate, setStartDate] = useState('05 Sep 2026');
  const [error, setError] = useState('');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !destination.trim() || budget <= 0) {
      setError('Please enter a trip title, destination, and a valid positive budget.');
      return;
    }
    setError('');
    const daysCount = Math.max(1, Math.min(10, durationDays));
    const coverTheme: CoverTheme = prefillDestination?.coverTheme ?? 'munnar';

    const newTrip: Trip = {
      id: `trip-${Date.now()}`,
      title: title.trim(),
      destination: destination.trim(),
      countryOrState: region.trim() || (scope === 'Domestic' ? 'India' : 'International'),
      scope,
      status: 'Upcoming',
      startDate: startDate.trim() || '05 Sep 2026',
      endDate: `${daysCount} Days`,
      durationDays: daysCount,
      currencyCode: 'INR',
      totalBudget: budget,
      categoryBudgets: {
        Transport: Math.round(budget * 0.28),
        Accommodation: Math.round(budget * 0.34),
        Food: Math.round(budget * 0.18),
        Activities: Math.round(budget * 0.12),
        Shopping: Math.round(budget * 0.05),
        Miscellaneous: Math.round(budget * 0.03),
      },
      coverTheme,
      weatherLabel: prefillDestination?.weatherSummary ?? '24°C · Mild & Clear (Sample Guidance)',
      tripNotes: 'Created from RoamLedger trip planner. Add activities and track expenses below.',
      itinerary: Array.from({ length: daysCount }, (_, i) => ({
        dayNumber: i + 1,
        dateLabel: `Day ${i + 1}`,
        themeTitle:
          i === 0
            ? 'Arrival & Local Orientation'
            : i === daysCount - 1
              ? 'Highlights & Departure'
              : 'Main Exploration Day',
        activities:
          i === 0
            ? [
                {
                  id: `act-${Date.now()}-${i}-1`,
                  time: '11:00',
                  title: `Arrive in ${destination.trim()} & Check-in`,
                  location: region.trim() || destination.trim(),
                  category: 'Transit',
                  estimatedCost: Math.round(budget * 0.05),
                },
              ]
            : [],
      })),
      expenses: [],
      packingList: [
        { id: `pk-${Date.now()}-1`, label: 'Travel ID & Bookings Folder', group: 'Essentials', packed: false },
        { id: `pk-${Date.now()}-2`, label: 'Comfortable Walking Shoes', group: 'Footwear', packed: false },
        { id: `pk-${Date.now()}-3`, label: 'Breathable Day Outfits (3)', group: 'Clothing', packed: false },
      ],
    };

    onCreate(newTrip);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Create New Trip"
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CalendarPlus className="w-5 h-5 text-[#0D9488]" />
            <h2 className="text-base font-bold text-[#0F172A]">
              {prefillDestination ? `Add ${prefillDestination.name} to Trips` : 'Plan a New Trip'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3.5 text-sm">
          {error && (
            <div role="alert" className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Trip Name
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Munnar Monsoon Retreat"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:border-[#0D9488]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Destination
              </label>
              <input
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="e.g., Munnar, Kerala"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Trip Type
              </label>
              <select
                value={scope}
                onChange={(e) => setScope(e.target.value as TripScope)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option value="Domestic">Domestic</option>
                <option value="International">International</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Start Date
              </label>
              <input
                type="text"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Days
              </label>
              <input
                type="number"
                min={1}
                max={14}
                value={durationDays}
                onChange={(e) => setDurationDays(Number(e.target.value) || 1)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Total Budget (₹)
              </label>
              <input
                type="number"
                min={1000}
                step={500}
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-semibold cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              Create Trip
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface ConfirmDeleteModalProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export const ConfirmDeleteModal: React.FC<ConfirmDeleteModalProps> = ({
  open,
  title,
  message,
  confirmLabel = 'Yes, Delete',
  onCancel,
  onConfirm,
}) => {
  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-sm p-5 space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-red-50 border border-red-200 text-red-600 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#0F172A]">{title}</h3>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">{message}</p>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

interface DemoAuthModalProps {
  open: boolean;
  onClose: () => void;
  onAuthenticate: (user: DemoUser) => void;
}

export const DemoAuthModal: React.FC<DemoAuthModalProps> = ({
  open,
  onClose,
  onAuthenticate,
}) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('traveler@roamledger.demo');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'signup' && name.trim().length < 2) {
      setError('Please enter your name (at least 2 characters).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setError('');
    const displayName =
      mode === 'signup'
        ? name.trim()
        : email.split('@')[0].replace(/[._-]+/g, ' ') || 'Demo Traveler';

    onAuthenticate({
      signedIn: true,
      name: displayName,
      email: email.trim(),
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Demo Authentication Modal"
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-[#0D9488]">
              <Lock className="w-3 h-3" />
              Simulated Frontend Auth • No backend required
            </span>
            <h2 className="text-base font-bold text-[#0F172A] mt-0.5">
              {mode === 'login' ? 'Sign in to RoamLedger' : 'Create Demo Account'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close auth modal"
            className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-xs">
          {/* Mode Tabs */}
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 border border-slate-200">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`py-1.5 rounded-lg font-semibold cursor-pointer ${
                mode === 'login'
                  ? 'bg-white text-[#0F172A] shadow-2xs'
                  : 'text-slate-600'
              }`}
            >
              Log In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setError('');
              }}
              className={`py-1.5 rounded-lg font-semibold cursor-pointer ${
                mode === 'signup'
                  ? 'bg-white text-[#0F172A] shadow-2xs'
                  : 'text-slate-600'
              }`}
            >
              Sign Up
            </button>
          </div>

          {/* 1-Click Demo Button */}
          <button
            type="button"
            onClick={() => {
              onAuthenticate({
                signedIn: true,
                name: 'Demo Traveler',
                email: 'demo@roamledger.app',
              });
              onClose();
            }}
            className="w-full py-2.5 px-4 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >
            <UserCheck className="w-4 h-4 text-[#2DD4BF]" />
            Continue as Demo Traveler (1-Click)
          </button>

          <div className="relative flex items-center justify-center">
            <span className="border-t border-slate-200 w-full" />
            <span className="px-2 bg-white text-[11px] text-slate-400 shrink-0">
              or test form validation
            </span>
            <span className="border-t border-slate-200 w-full" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            {error && (
              <div
                role="alert"
                className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 font-medium"
              >
                {error}
              </div>
            )}

            {mode === 'signup' && (
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Aarav Sharma"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
            )}

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Password (min 6 chars)
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-semibold cursor-pointer"
            >
              {mode === 'login' ? 'Sign In (Simulated)' : 'Create Account (Simulated)'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

interface HelpGuideModalProps {
  open: boolean;
  onClose: () => void;
  onRequestResetData: () => void;
}

export const HelpGuideModal: React.FC<HelpGuideModalProps> = ({
  open,
  onClose,
  onRequestResetData,
}) => {
  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="RoamLedger Help and SRS Scope Guide"
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-xl p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div className="flex items-center gap-2">
            <Compass className="w-5 h-5 text-[#0D9488]" />
            <h2 className="text-base font-bold text-[#0F172A]">
              Help &amp; SRS Scope Guide
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close help guide"
            className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3 text-xs text-slate-700 leading-relaxed">
          <div className="p-3 rounded-xl bg-teal-50/70 border border-teal-200 space-y-1">
            <p className="font-bold text-[#0F172A]">
              How to Test the 6 Pages End-to-End (Shared Trip Context)
            </p>
            <ol className="list-decimal list-inside space-y-0.5 text-slate-700">
              <li>
                <strong>Home:</strong> View trip snapshots or click a Seasonal card (e.g. Monsoon Escapes).
              </li>
              <li>
                <strong>Destinations:</strong> Filter &amp; compare destinations, then click <em>Add to Trip</em>.
              </li>
              <li>
                <strong>Itinerary:</strong> Add, edit, reorder, or delete activities across days, or open <em>Trip Summary</em> to print/copy.
              </li>
              <li>
                <strong>Budget:</strong> Adjust category estimates or add an expense—totals sync back to Home immediately.
              </li>
              <li>
                <strong>Outfits &amp; Assistant:</strong> Assign day outfits, tick packing items, and query live trip context in chat.
              </li>
            </ol>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <p className="font-bold text-[#0F172A] flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-[#0D9488]" />
                Core SRS Scope
              </p>
              <p>
                Home / Dashboard, Destination Planner, Itinerary Planner, Budget &amp; Expenses, and Printable Trip Summary.
              </p>
            </div>
            <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 space-y-1">
              <p className="font-bold text-[#0F172A] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                Proposed Enhancements
              </p>
              <p>
                Outfit &amp; Packing Planner (sample weather) and Travel Assistant Chatbot (simulated trip-aware replies).
              </p>
            </div>
          </div>

          <p className="text-[11px] text-slate-500">
            <strong>Data &amp; Persistence Note:</strong> All prices, weather labels, demo auth, and assistant replies use illustrative frontend sample data. Your edits are saved locally in browser <code>localStorage</code>.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={() => {
              onClose();
              onRequestResetData();
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Sample Data
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-[#0F172A] text-white text-xs font-semibold cursor-pointer"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};
