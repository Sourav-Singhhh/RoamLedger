import React, { useState } from 'react';
import {
  ArrowRight,
  CalendarDays,
  Compass,
  Lock,
  Mail,
  MapPin,
  ShieldCheck,
  User,
  Wallet,
} from 'lucide-react';
import type { DemoUser } from '../types/travel';
import { CoverArtwork } from '../components/CoverArtwork';

interface AuthPageProps {
  onLogin: (user: DemoUser) => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({ onLogin }) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();

    if (mode === 'signup' && fullName.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setError('');
    const derivedName =
      mode === 'signup'
        ? fullName.trim()
        : trimmedEmail
            .split('@')[0]
            .replace(/[._-]+/g, ' ')
            .replace(/\b\w/g, (c) => c.toUpperCase()) || 'Traveler';

    onLogin({
      signedIn: true,
      name: derivedName,
      email: trimmedEmail,
    });
  };

  const handleContinueAsGuest = () => {
    onLogin({
      signedIn: true,
      name: 'Guest Traveler',
      email: 'guest@roamledger.app',
    });
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-5xl rounded-3xl bg-white border border-slate-200 shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Scenic Travel Panel */}
        <div className="lg:col-span-6 bg-[#0F172A] text-white p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden">
          <div className="space-y-6 relative z-10">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-[#0D9488] text-white flex items-center justify-center shadow-sm">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <span className="font-bold text-lg tracking-tight block leading-none">
                  RoamLedger
                </span>
                <span className="text-xs text-slate-300">
                  Travel Itinerary &amp; Expense Planner
                </span>
              </div>
            </div>

            <div className="rounded-2xl overflow-hidden border border-white/15 shadow-lg">
              <CoverArtwork theme="kyoto" className="w-full h-44 sm:h-52" />
            </div>

            <div className="space-y-2">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight leading-tight">
                Plan every day, track every rupee.
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Discover seasonal destinations, organize chronological trip schedules, and monitor spending across every leg of your journey.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 pt-6 relative z-10 text-xs">
            <div className="rounded-xl bg-white/8 border border-white/10 p-3 space-y-1">
              <Compass className="w-4 h-4 text-[#2DD4BF]" />
              <div className="font-semibold">Destinations</div>
              <div className="text-[11px] text-slate-400">Compare &amp; filter</div>
            </div>
            <div className="rounded-xl bg-white/8 border border-white/10 p-3 space-y-1">
              <CalendarDays className="w-4 h-4 text-[#2DD4BF]" />
              <div className="font-semibold">Itineraries</div>
              <div className="text-[11px] text-slate-400">Day-wise timelines</div>
            </div>
            <div className="rounded-xl bg-white/8 border border-white/10 p-3 space-y-1">
              <Wallet className="w-4 h-4 text-[#2DD4BF]" />
              <div className="font-semibold">Budgets</div>
              <div className="text-[11px] text-slate-400">Live expense split</div>
            </div>
          </div>
        </div>

        {/* Right Clean Sign In / Create Account Form */}
        <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-center">
          <div className="w-full max-w-md mx-auto space-y-6">
            <div className="space-y-1.5">
              <h2 className="text-2xl font-bold tracking-tight text-[#0F172A]">
                {mode === 'login' ? 'Welcome back' : 'Create your account'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600">
                {mode === 'login'
                  ? 'Sign in to access your saved trips, itineraries, and budgets.'
                  : 'Start planning your upcoming trips and tracking expenses in one place.'}
              </p>
            </div>

            {/* Mode Tabs */}
            <div
              role="tablist"
              aria-label="Authentication mode"
              className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 border border-slate-200 text-xs"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className={`py-2 rounded-lg font-semibold transition-all cursor-pointer ${
                  mode === 'login'
                    ? 'bg-white text-[#0F172A] shadow-xs'
                    : 'text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signup'}
                onClick={() => {
                  setMode('signup');
                  setError('');
                }}
                className={`py-2 rounded-lg font-semibold transition-all cursor-pointer ${
                  mode === 'signup'
                    ? 'bg-white text-[#0F172A] shadow-xs'
                    : 'text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                Create Account
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div
                  role="alert"
                  className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium"
                >
                  {error}
                </div>
              )}

              {mode === 'signup' && (
                <div>
                  <label
                    htmlFor="auth-fullname"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="auth-fullname"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Aarav Sharma"
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-[#0F172A] focus:border-[#0D9488]"
                    />
                  </div>
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="auth-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-[#0F172A] focus:border-[#0D9488]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="auth-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-[#0F172A] focus:border-[#0D9488]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-semibold shadow-sm cursor-pointer transition-all active:scale-[0.99]"
              >
                <span>{mode === 'login' ? 'Sign In' : 'Create Account'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="pt-1 text-center space-y-3">
              <button
                type="button"
                onClick={handleContinueAsGuest}
                className="text-xs sm:text-sm font-semibold text-[#0D9488] hover:text-[#0F766E] hover:underline cursor-pointer"
              >
                Continue as Guest →
              </button>

              <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400 pt-2 border-t border-slate-100">
                <ShieldCheck className="w-3.5 h-3.5 text-[#0D9488]" />
                <span>Your trips &amp; budgets stay saved in this browser</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
