import { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { INITIAL_TRIPS } from './data/sampleTravelData';
import type {
  ActivityItem,
  DemoUser,
  Destination,
  ExpenseCategory,
  ExpenseItem,
  OutfitSuggestion,
  PackingItem,
  PageId,
  SeasonTag,
  Trip,
} from './types/travel';
import { TopNav } from './components/TopNav';
import {
  ConfirmDeleteModal,
  CreateTripModal,
  DemoAuthModal,
  HelpGuideModal,
} from './components/SharedModals';
import { TripSummaryModal } from './components/TripSummaryModal';
import { HomePage } from './pages/HomePage';
import { DestinationsPage } from './pages/DestinationsPage';
import { ItineraryPage } from './pages/ItineraryPage';
import { BudgetPage } from './pages/BudgetPage';
import { OutfitsPage } from './pages/OutfitsPage';
import { AssistantPage } from './pages/AssistantPage';

const LS_TRIPS_KEY = 'roamledger_trips_v1';
const LS_SELECTED_TRIP_KEY = 'roamledger_selected_trip_v1';
const LS_USER_KEY = 'roamledger_user_v1';

const DEFAULT_DEMO_USER: DemoUser = {
  signedIn: true,
  name: 'Demo Traveler',
  email: 'demo@roamledger.app',
};

function loadInitialTrips(): Trip[] {
  try {
    const raw = window.localStorage.getItem(LS_TRIPS_KEY);
    if (!raw) return INITIAL_TRIPS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_TRIPS;
  } catch {
    return INITIAL_TRIPS;
  }
}

function loadInitialSelectedTripId(trips: Trip[]): string {
  try {
    const saved = window.localStorage.getItem(LS_SELECTED_TRIP_KEY);
    if (saved && trips.some((t) => t.id === saved)) return saved;
  } catch {
    // ignore storage errors
  }
  return trips[0]?.id ?? '';
}

function loadInitialUser(): DemoUser {
  try {
    const raw = window.localStorage.getItem(LS_USER_KEY);
    if (!raw) return DEFAULT_DEMO_USER;
    const parsed = JSON.parse(raw) as DemoUser;
    if (typeof parsed.signedIn === 'boolean' && typeof parsed.name === 'string') {
      return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_DEMO_USER;
}

export function App() {
  const [activePage, setActivePage] = useState<PageId>('home');
  const [trips, setTrips] = useState<Trip[]>(loadInitialTrips);
  const [selectedTripId, setSelectedTripId] = useState<string>(() =>
    loadInitialSelectedTripId(loadInitialTrips())
  );
  const [demoUser, setDemoUser] = useState<DemoUser>(loadInitialUser);
  const [selectedDayNumber, setSelectedDayNumber] = useState<number>(1);
  const [emptyPreview, setEmptyPreview] = useState<boolean>(false);

  const [seasonFilterForDestinations, setSeasonFilterForDestinations] =
    useState<SeasonTag | 'ALL'>('ALL');
  const [createTripOpen, setCreateTripOpen] = useState<boolean>(false);
  const [prefillDest, setPrefillDest] = useState<Destination | null>(null);
  const [deleteTripTarget, setDeleteTripTarget] = useState<Trip | null>(null);
  const [helpOpen, setHelpOpen] = useState<boolean>(false);
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [summaryOpen, setSummaryOpen] = useState<boolean>(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState<boolean>(false);
  const [autoOpenAddExpense, setAutoOpenAddExpense] = useState<boolean>(false);

  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Persist to browser localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(LS_TRIPS_KEY, JSON.stringify(trips));
    } catch {
      // ignore quota errors
    }
  }, [trips]);

  useEffect(() => {
    try {
      window.localStorage.setItem(LS_SELECTED_TRIP_KEY, selectedTripId);
    } catch {
      // ignore storage errors
    }
  }, [selectedTripId]);

  useEffect(() => {
    try {
      window.localStorage.setItem(LS_USER_KEY, JSON.stringify(demoUser));
    } catch {
      // ignore storage errors
    }
  }, [demoUser]);

  const showToast = useCallback((msg: string) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast(msg);
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 4500);
  }, []);

  const activeTrip =
    trips.find((t) => t.id === selectedTripId) ?? trips[0] ?? null;

  const handleSelectTrip = (tripId: string) => {
    setSelectedTripId(tripId);
    setSelectedDayNumber(1);
  };

  const handleNavigate = (page: PageId) => {
    if (page === 'destinations' && activePage !== 'destinations') {
      setSeasonFilterForDestinations('ALL');
    }
    if (page !== 'budget') {
      setAutoOpenAddExpense(false);
    }
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenSeason = (season: SeasonTag) => {
    setSeasonFilterForDestinations(season);
    setActivePage('destinations');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetSampleData = () => {
    setTrips(INITIAL_TRIPS);
    setSelectedTripId(INITIAL_TRIPS[0].id);
    setSelectedDayNumber(1);
    setEmptyPreview(false);
    setDemoUser(DEFAULT_DEMO_USER);
    try {
      window.localStorage.removeItem(LS_TRIPS_KEY);
      window.localStorage.removeItem(LS_SELECTED_TRIP_KEY);
      window.localStorage.removeItem(LS_USER_KEY);
    } catch {
      // ignore storage errors
    }
    showToast('Sample data restored to the 3 default trips.');
  };

  const handleCreateTrip = (newTrip: Trip) => {
    setTrips((prev) => [newTrip, ...prev]);
    setSelectedTripId(newTrip.id);
    setSelectedDayNumber(1);
    setEmptyPreview(false);
    setActivePage('itinerary');
    showToast(`Trip "${newTrip.title}" created and saved locally.`);
  };

  const handleDeleteTrip = (tripId: string) => {
    setTrips((prev) => {
      const next = prev.filter((t) => t.id !== tripId);
      if (selectedTripId === tripId) {
        setSelectedTripId(next[0]?.id ?? '');
      }
      return next;
    });
    showToast('Trip removed from My Trips.');
  };

  // Itinerary Handlers
  const handleSaveActivity = (
    tripId: string,
    dayNum: number,
    activity: ActivityItem,
    isEdit: boolean
  ) => {
    setTrips((prev) =>
      prev.map((t) => {
        if (t.id !== tripId) return t;
        return {
          ...t,
          itinerary: t.itinerary.map((d) => {
            if (d.dayNumber !== dayNum) return d;
            const nextActivities = isEdit
              ? d.activities.map((a) => (a.id === activity.id ? activity : a))
              : [...d.activities, activity].sort((a, b) =>
                  a.time.localeCompare(b.time)
                );
            return { ...d, activities: nextActivities };
          }),
        };
      })
    );
    showToast(isEdit ? 'Activity updated.' : `Added "${activity.title}" to Day ${dayNum}.`);
  };

  const handleDeleteActivity = (
    tripId: string,
    dayNum: number,
    activityId: string
  ) => {
    setTrips((prev) =>
      prev.map((t) => {
        if (t.id !== tripId) return t;
        return {
          ...t,
          itinerary: t.itinerary.map((d) =>
            d.dayNumber === dayNum
              ? {
                  ...d,
                  activities: d.activities.filter((a) => a.id !== activityId),
                }
              : d
          ),
        };
      })
    );
    showToast('Activity removed from itinerary.');
  };

  const handleMoveActivity = (
    tripId: string,
    dayNum: number,
    index: number,
    direction: -1 | 1
  ) => {
    setTrips((prev) =>
      prev.map((t) => {
        if (t.id !== tripId) return t;
        return {
          ...t,
          itinerary: t.itinerary.map((d) => {
            if (d.dayNumber !== dayNum) return d;
            const targetIdx = index + direction;
            if (targetIdx < 0 || targetIdx >= d.activities.length) return d;
            const copy = [...d.activities];
            const [moved] = copy.splice(index, 1);
            copy.splice(targetIdx, 0, moved);
            return { ...d, activities: copy };
          }),
        };
      })
    );
    showToast('Activity order updated.');
  };

  const handleAddDay = (tripId: string) => {
    let newDayNum = 1;
    setTrips((prev) =>
      prev.map((t) => {
        if (t.id !== tripId) return t;
        newDayNum = t.itinerary.length + 1;
        return {
          ...t,
          durationDays: newDayNum,
          itinerary: [
            ...t.itinerary,
            {
              dayNumber: newDayNum,
              dateLabel: `Day ${newDayNum}`,
              themeTitle: 'Flexible Exploration Day',
              activities: [],
            },
          ],
        };
      })
    );
    setSelectedDayNumber(newDayNum);
    showToast(`Added Day ${newDayNum} to itinerary.`);
  };

  const handleUpdateTripNotes = (tripId: string, notes: string) => {
    setTrips((prev) =>
      prev.map((t) => (t.id === tripId ? { ...t, tripNotes: notes } : t))
    );
  };

  // Budget & Expense Handlers
  const handleUpdateCategoryBudget = (
    tripId: string,
    category: ExpenseCategory,
    amount: number
  ) => {
    setTrips((prev) =>
      prev.map((t) =>
        t.id === tripId
          ? {
              ...t,
              categoryBudgets: { ...t.categoryBudgets, [category]: amount },
            }
          : t
      )
    );
  };

  const handleSaveExpense = (
    tripId: string,
    expense: ExpenseItem,
    isEdit: boolean
  ) => {
    setTrips((prev) =>
      prev.map((t) => {
        if (t.id !== tripId) return t;
        const nextExpenses = isEdit
          ? t.expenses.map((e) => (e.id === expense.id ? expense : e))
          : [expense, ...t.expenses];
        return { ...t, expenses: nextExpenses };
      })
    );
    showToast(isEdit ? 'Expense updated.' : 'Expense added.');
  };

  const handleDeleteExpense = (tripId: string, expenseId: string) => {
    setTrips((prev) =>
      prev.map((t) =>
        t.id === tripId
          ? { ...t, expenses: t.expenses.filter((e) => e.id !== expenseId) }
          : t
      )
    );
    showToast('Expense deleted.');
  };

  // Outfits & Packing Handlers
  const handleAssignOutfitToDay = (
    tripId: string,
    dayNum: number,
    outfit: OutfitSuggestion
  ) => {
    setTrips((prev) =>
      prev.map((t) =>
        t.id === tripId
          ? {
              ...t,
              itinerary: t.itinerary.map((d) =>
                d.dayNumber === dayNum
                  ? { ...d, assignedOutfitId: outfit.id }
                  : d
              ),
            }
          : t
      )
    );
    showToast(`Assigned "${outfit.title}" to Day ${dayNum}.`);
  };

  const handleAddOutfitToPacking = (
    tripId: string,
    outfit: OutfitSuggestion
  ) => {
    let addedCount = 0;
    setTrips((prev) =>
      prev.map((t) => {
        if (t.id !== tripId) return t;
        const existingLabels = new Set(
          t.packingList.map((p) => p.label.toLowerCase())
        );
        const newItems: PackingItem[] = outfit.packingGroupItems
          .filter((item) => !existingLabels.has(item.label.toLowerCase()))
          .map((item, idx) => ({
            id: `pk-${Date.now()}-${idx}`,
            label: item.label,
            group: item.group,
            packed: false,
          }));
        addedCount = newItems.length;
        return { ...t, packingList: [...t.packingList, ...newItems] };
      })
    );
    showToast(
      addedCount > 0
        ? `Added ${addedCount} outfit items to your packing checklist.`
        : 'All items from this outfit are already in your packing list.'
    );
  };

  const handleTogglePackingItem = (tripId: string, itemId: string) => {
    setTrips((prev) =>
      prev.map((t) =>
        t.id === tripId
          ? {
              ...t,
              packingList: t.packingList.map((p) =>
                p.id === itemId ? { ...p, packed: !p.packed } : p
              ),
            }
          : t
      )
    );
  };

  const handleAddCustomPackingItem = (
    tripId: string,
    label: string,
    group: PackingItem['group']
  ) => {
    setTrips((prev) =>
      prev.map((t) =>
        t.id === tripId
          ? {
              ...t,
              packingList: [
                ...t.packingList,
                { id: `pk-${Date.now()}`, label, group, packed: false },
              ],
            }
          : t
      )
    );
    showToast(`Added "${label}" to ${group}.`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <TopNav
        activePage={activePage}
        onNavigate={handleNavigate}
        trips={trips}
        selectedTripId={activeTrip?.id ?? ''}
        onSelectTrip={handleSelectTrip}
        onOpenHelp={() => setHelpOpen(true)}
        demoUser={demoUser}
        emptyPreview={emptyPreview}
        onOpenAuthModal={() => setAuthModalOpen(true)}
        onToggleEmptyPreview={() => setEmptyPreview((v) => !v)}
        onRequestResetData={() => setResetConfirmOpen(true)}
        onSignOut={() => {
          setDemoUser({ signedIn: false, name: 'Guest', email: '' });
          showToast('Signed out of Demo Traveler profile (Guest Mode active).');
        }}
      />

      <main
        className={`flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 ${
          summaryOpen ? 'no-print' : ''
        }`}
      >
        {activePage === 'home' && (
          <HomePage
            trips={trips}
            activeTrip={activeTrip}
            emptyPreview={emptyPreview}
            onToggleEmptyPreview={() => setEmptyPreview((v) => !v)}
            onSelectTripAndOpen={(tripId, page) => {
              handleSelectTrip(tripId);
              handleNavigate(page);
            }}
            onOpenCreateTrip={() => {
              setPrefillDest(null);
              setCreateTripOpen(true);
            }}
            onRequestDeleteTrip={(t) => setDeleteTripTarget(t)}
            onNavigate={handleNavigate}
            onOpenSeason={handleOpenSeason}
            onOpenAddExpenseQuick={() => {
              setAutoOpenAddExpense(true);
              handleNavigate('budget');
            }}
            onOpenTripSummary={() => setSummaryOpen(true)}
          />
        )}

        {activePage === 'destinations' && (
          <DestinationsPage
            key={seasonFilterForDestinations}
            initialSeason={seasonFilterForDestinations}
            onClearInitialSeason={() => setSeasonFilterForDestinations('ALL')}
            onNavigate={handleNavigate}
            onAddToTrip={(dest) => {
              setPrefillDest(dest);
              setCreateTripOpen(true);
            }}
          />
        )}

        {activePage === 'itinerary' && (
          <ItineraryPage
            trip={activeTrip}
            selectedDayNumber={selectedDayNumber}
            onSelectDay={setSelectedDayNumber}
            onNavigate={handleNavigate}
            onSaveActivity={handleSaveActivity}
            onDeleteActivity={handleDeleteActivity}
            onMoveActivity={handleMoveActivity}
            onAddDay={handleAddDay}
            onUpdateTripNotes={handleUpdateTripNotes}
            onOpenTripSummary={() => setSummaryOpen(true)}
          />
        )}

        {activePage === 'budget' && (
          <BudgetPage
            trip={activeTrip}
            autoOpenAddExpense={autoOpenAddExpense}
            onNavigate={handleNavigate}
            onUpdateCategoryBudget={handleUpdateCategoryBudget}
            onSaveExpense={handleSaveExpense}
            onDeleteExpense={handleDeleteExpense}
          />
        )}

        {activePage === 'outfits' && (
          <OutfitsPage
            trip={activeTrip}
            selectedDayNumber={selectedDayNumber}
            onSelectDay={setSelectedDayNumber}
            onNavigate={handleNavigate}
            onAssignOutfitToDay={handleAssignOutfitToDay}
            onAddOutfitToPacking={handleAddOutfitToPacking}
            onTogglePackingItem={handleTogglePackingItem}
            onAddCustomPackingItem={handleAddCustomPackingItem}
          />
        )}

        {activePage === 'assistant' && (
          <AssistantPage
            trip={activeTrip}
            trips={trips}
            onSelectTrip={handleSelectTrip}
            onNavigate={handleNavigate}
          />
        )}
      </main>

      <footer className="no-print border-t border-slate-200 bg-white">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            RoamLedger · Travel Itinerary &amp; Expense Planner Prototype (Sample Data · Saved in localStorage)
          </span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => handleNavigate('home')}
              className="hover:text-[#0D9488] cursor-pointer"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('destinations')}
              className="hover:text-[#0D9488] cursor-pointer"
            >
              Destinations
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('itinerary')}
              className="hover:text-[#0D9488] cursor-pointer"
            >
              Itinerary
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('budget')}
              className="hover:text-[#0D9488] cursor-pointer"
            >
              Budget
            </button>
          </div>
        </div>
      </footer>

      {/* Global Modals */}
      <CreateTripModal
        key={prefillDest ? prefillDest.id : `new-${createTripOpen}`}
        open={createTripOpen}
        prefillDestination={prefillDest}
        onClose={() => {
          setCreateTripOpen(false);
          setPrefillDest(null);
        }}
        onCreate={handleCreateTrip}
      />

      <ConfirmDeleteModal
        open={Boolean(deleteTripTarget)}
        title="Delete Trip"
        message={`Are you sure you want to delete "${deleteTripTarget?.title}" along with its itinerary and expenses?`}
        onCancel={() => setDeleteTripTarget(null)}
        onConfirm={() => {
          if (deleteTripTarget) {
            handleDeleteTrip(deleteTripTarget.id);
          }
          setDeleteTripTarget(null);
        }}
      />

      <ConfirmDeleteModal
        open={resetConfirmOpen}
        title="Reset Sample Data"
        message="Restore the 3 default sample trips (Goa, Kyoto & Tokyo, Jaipur) and clear locally saved edits?"
        confirmLabel="Yes, Reset Data"
        onCancel={() => setResetConfirmOpen(false)}
        onConfirm={() => {
          handleResetSampleData();
          setResetConfirmOpen(false);
        }}
      />

      <DemoAuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticate={(user) => {
          setDemoUser(user);
          showToast(`Signed in as ${user.name} (Simulated Frontend Auth).`);
        }}
      />

      <TripSummaryModal
        open={summaryOpen}
        trip={activeTrip}
        onClose={() => setSummaryOpen(false)}
        onCopySuccess={() => showToast('Trip summary copied to clipboard.')}
      />

      <HelpGuideModal
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        onRequestResetData={() => setResetConfirmOpen(true)}
      />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-5 right-5 z-50 max-w-sm rounded-xl bg-[#0F172A] text-white px-4 py-3 shadow-xl border border-slate-700 flex items-center gap-2.5 text-xs font-medium"
        >
          <CheckCircle2 className="w-4 h-4 text-[#2DD4BF] shrink-0" />
          <span className="flex-1">{toast}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss toast"
            className="p-0.5 rounded hover:bg-white/10 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
