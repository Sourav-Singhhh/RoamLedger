import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  CalendarDays,
  ChevronDown,
  Compass,
  HelpCircle,
  Home,
  LogIn,
  LogOut,
  MapPin,
  Menu,
  RotateCcw,
  Shirt,
  User,
  UserPlus,
  Wallet,
  X,
} from 'lucide-react';
import type { DemoUser, PageId, Trip } from '../types/travel';

interface TopNavProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  trips: Trip[];
  selectedTripId: string;
  onSelectTrip: (tripId: string) => void;
  onOpenHelp: () => void;
  demoUser: DemoUser;
  emptyPreview: boolean;
  onOpenAuthModal: () => void;
  onToggleEmptyPreview: () => void;
  onRequestResetData: () => void;
  onSignOut: () => void;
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
  demoUser,
  emptyPreview,
  onOpenAuthModal,
  onToggleEmptyPreview,
  onRequestResetData,
  onSignOut,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setProfileMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  return (
    <header className="no-print sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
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

        {/* Right: Current Trip Selector + Help + Interactive Profile Dropdown */}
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
              className="max-w-[180px] px-2.5 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-[#0F172A] hover:border-slate-300 cursor-pointer disabled:opacity-50"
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
            title="Help & SRS Scope Guide"
            aria-label="Open Help and SRS Scope Guide"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer"
          >
            <HelpCircle className="w-4 h-4 text-[#0D9488]" />
            <span className="hidden md:inline">Help</span>
          </button>

          {/* Interactive Profile / Demo Auth Menu */}
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => setProfileMenuOpen((v) => !v)}
              aria-expanded={profileMenuOpen}
              aria-haspopup="menu"
              aria-label="Profile and Demo Account Menu"
              className="inline-flex items-center gap-1.5 pl-1.5 pr-2 py-1 rounded-full bg-teal-50 border border-teal-200 text-[#0D9488] hover:bg-teal-100/70 text-xs font-semibold cursor-pointer"
            >
              <span className="w-6 h-6 rounded-full bg-[#0D9488] text-white flex items-center justify-center">
                <User className="w-3.5 h-3.5" />
              </span>
              <span className="hidden xl:inline max-w-[100px] truncate text-[#0F172A]">
                {demoUser.signedIn ? demoUser.name : 'Guest'}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
            </button>

            {profileMenuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-64 rounded-2xl bg-white border border-slate-200 shadow-xl py-2 z-50 text-xs"
              >
                <div className="px-3.5 py-2.5 border-b border-slate-100">
                  <div className="font-bold text-[#0F172A]">
                    {demoUser.signedIn ? demoUser.name : 'Guest Mode (Signed Out)'}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">
                    {demoUser.signedIn
                      ? demoUser.email
                      : 'Sign in for simulated demo profile'}
                  </div>
                </div>

                <div className="py-1">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      onOpenAuthModal();
                    }}
                    className="w-full px-3.5 py-2 text-left flex items-center gap-2 text-slate-700 hover:bg-slate-50 font-medium cursor-pointer"
                  >
                    <LogIn className="w-3.5 h-3.5 text-[#0D9488]" />
                    <span>Open Auth Modal (Login / Sign Up)</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      onToggleEmptyPreview();
                      onNavigate('home');
                    }}
                    className="w-full px-3.5 py-2 text-left flex items-center gap-2 text-slate-700 hover:bg-slate-50 font-medium cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5 text-amber-600" />
                    <span>
                      {emptyPreview
                        ? 'Exit New User (Empty State)'
                        : 'Switch to New User (Empty State)'}
                    </span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      onRequestResetData();
                    }}
                    className="w-full px-3.5 py-2 text-left flex items-center gap-2 text-slate-700 hover:bg-slate-50 font-medium cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
                    <span>Reset Sample Data</span>
                  </button>
                </div>

                {demoUser.signedIn && (
                  <div className="pt-1 border-t border-slate-100">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        onSignOut();
                      }}
                      className="w-full px-3.5 py-2 text-left flex items-center gap-2 text-red-600 hover:bg-red-50 font-semibold cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            )}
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
