import React, { useState } from 'react';
import {
  Bot,
  CalendarDays,
  Compass,
  HelpCircle,
  Home,
  MapPin,
  Menu,
  Shirt,
  User,
  Wallet,
  X,
} from 'lucide-react';
import type { PageId, Trip } from '../types/travel';

interface TopNavProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  trips: Trip[];
  selectedTripId: string;
  onSelectTrip: (tripId: string) => void;
  onOpenHelp: () => void;
}

const NAV_ITEMS: Array<{
  id: PageId;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'home', label: 'Home', Icon: Home },
  { id: 'destinations', label: 'Destinations', Icon: Compass },
  { id: 'itinerary', label: 'Itinerary', Icon: CalendarDays },
  { id: 'budget', label: 'Budget', Icon: Wallet },
  { id: 'outfits', label: 'Outfits', Icon: Shirt },
  { id: 'assistant', label: 'Assistant', Icon: Bot },
];

export const TopNav: React.FC<TopNavProps> = ({
  activePage,
  onNavigate,
  trips,
  selectedTripId,
  onSelectTrip,
  onOpenHelp,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Left: Brand Logo */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2.5 text-left cursor-pointer group shrink-0"
        >
          <div className="w-9 h-9 rounded-xl bg-[#0F172A] text-white flex items-center justify-center shadow-sm group-hover:bg-[#0D9488] transition-colors">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <span className="font-bold text-base tracking-tight text-[#0F172A] block leading-none">
              RoamLedger
            </span>
            <span className="text-[11px] text-slate-500 font-medium hidden sm:block mt-0.5">
              Itinerary &amp; Expense Workspace
            </span>
          </div>
        </button>

        {/* Center: 6 Page Links (Desktop) */}
        <nav
          aria-label="Primary Workspace Navigation"
          className="hidden lg:flex items-center gap-1 bg-slate-100/90 p-1 rounded-xl border border-slate-200"
        >
          {NAV_ITEMS.map(({ id, label, Icon }) => {
            const active = activePage === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onNavigate(id)}
                aria-current={active ? 'page' : undefined}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer active:scale-[0.98] ${
                  active
                    ? 'bg-[#0F172A] text-white shadow-sm'
                    : 'text-slate-600 hover:text-[#0F172A] hover:bg-white/80'
                }`}
              >
                <Icon
                  className={`w-3.5 h-3.5 ${active ? 'text-[#2DD4BF]' : ''}`}
                  aria-hidden="true"
                />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right: Current Trip Selector + Profile/Help */}
        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-1.5">
            <label
              htmlFor="global-trip-selector"
              className="text-[11px] font-medium text-slate-500 hidden xl:inline"
            >
              Active Trip:
            </label>
            <select
              id="global-trip-selector"
              value={selectedTripId}
              onChange={(e) => onSelectTrip(e.target.value)}
              disabled={trips.length === 0}
              aria-label="Current active trip"
              className="max-w-[190px] px-2.5 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-[#0F172A] hover:border-slate-300 cursor-pointer disabled:opacity-50"
            >
              {trips.length === 0 ? (
                <option value="">No trips yet</option>
              ) : (
                trips.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))
              )}
            </select>
          </div>

          <button
            type="button"
            onClick={onOpenHelp}
            title="Prototype Guide & Profile"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer"
          >
            <HelpCircle className="w-4 h-4 text-[#0D9488]" />
            <span className="hidden md:inline">Guide</span>
          </button>

          <div
            className="hidden sm:flex w-8 h-8 rounded-full bg-teal-50 border border-teal-200 text-[#0D9488] items-center justify-center"
            title="Traveller Profile (Demo User)"
            aria-label="Traveller Profile"
          >
            <User className="w-4 h-4" />
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle navigation menu"
            className="lg:hidden p-2 rounded-xl border border-slate-200 text-[#0F172A] hover:bg-slate-50 cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Tablet / Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-3">
          {trips.length > 0 && (
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                Active Trip Context
              </label>
              <select
                value={selectedTripId}
                onChange={(e) => onSelectTrip(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-[#0F172A]"
              >
                {trips.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title} ({t.status})
                  </option>
                ))}
              </select>
            </div>
          )}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {NAV_ITEMS.map(({ id, label, Icon }) => {
              const active = activePage === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    onNavigate(id);
                    setMobileMenuOpen(false);
                  }}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-xs font-semibold cursor-pointer ${
                    active
                      ? 'bg-[#0F172A] text-white border-[#0F172A]'
                      : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${active ? 'text-[#2DD4BF]' : ''}`} />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
};
