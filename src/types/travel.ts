export type PageId =
  | 'home'
  | 'destinations'
  | 'itinerary'
  | 'budget'
  | 'outfits'
  | 'assistant';

export type TripScope = 'Domestic' | 'International';
export type TripStatus = 'Upcoming' | 'Ongoing' | 'Completed';

export type ExpenseCategory =
  | 'Transport'
  | 'Accommodation'
  | 'Food'
  | 'Activities'
  | 'Shopping'
  | 'Miscellaneous';

export type InterestTag = 'Beach' | 'Adventure' | 'Heritage' | 'Nature' | 'City';
export type SeasonTag = 'Monsoon' | 'Winter' | 'Summer' | 'Autumn';

export type CoverTheme =
  | 'goa'
  | 'kyoto'
  | 'jaipur'
  | 'munnar'
  | 'manali'
  | 'andaman'
  | 'singapore'
  | 'udaipur';

export interface ActivityItem {
  id: string;
  time: string;
  title: string;
  location: string;
  category: 'Sightseeing' | 'Food & Cafe' | 'Transit' | 'Adventure' | 'Culture' | 'Relax';
  estimatedCost: number;
  notes?: string;
}

export interface ItineraryDay {
  dayNumber: number;
  dateLabel: string;
  themeTitle: string;
  assignedOutfitId?: string;
  activities: ActivityItem[];
}

export interface ExpenseItem {
  id: string;
  title: string;
  category: ExpenseCategory;
  amount: number;
  date: string;
  note?: string;
}

export interface PackingItem {
  id: string;
  label: string;
  group: 'Clothing' | 'Footwear' | 'Accessories' | 'Essentials';
  packed: boolean;
}

export interface Trip {
  id: string;
  title: string;
  destination: string;
  countryOrState: string;
  scope: TripScope;
  status: TripStatus;
  startDate: string;
  endDate: string;
  durationDays: number;
  currencyCode: 'INR' | 'JPY';
  secondaryRateNote?: string;
  totalBudget: number;
  categoryBudgets: Record<ExpenseCategory, number>;
  coverTheme: CoverTheme;
  weatherLabel: string;
  tripNotes: string;
  itinerary: ItineraryDay[];
  expenses: ExpenseItem[];
  packingList: PackingItem[];
}

export interface Destination {
  id: string;
  name: string;
  region: string;
  scope: TripScope;
  shortDescription: string;
  highlights: string[];
  suitableSeasons: SeasonTag[];
  interests: InterestTag[];
  idealDurationDays: number;
  estimatedCostInr: number;
  travelStyle: string;
  coverTheme: CoverTheme;
  weatherSummary: string;
}

export interface OutfitSuggestion {
  id: string;
  title: string;
  activityType: 'Coastal / Beach' | 'Heritage & Sightseeing' | 'Nature & Trekking' | 'Evening Dinner';
  weatherMatch: string;
  items: string[];
  packingGroupItems: Array<{ label: string; group: PackingItem['group'] }>;
  accentColor: string;
}

export interface ChatActionChip {
  label: string;
  targetPage: PageId;
  seasonFilter?: SeasonTag;
}

export interface ChatMessage {
  id: string;
  sender: 'assistant' | 'user';
  text: string;
  timestamp: string;
  actions?: ChatActionChip[];
}

export interface DemoUser {
  signedIn: boolean;
  name: string;
  email: string;
}
