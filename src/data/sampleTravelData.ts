import type {
  CoverTheme,
  Destination,
  ExpenseCategory,
  OutfitSuggestion,
  SeasonTag,
  Trip,
} from '../types/travel';

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Transport',
  'Accommodation',
  'Food',
  'Activities',
  'Shopping',
  'Miscellaneous',
];

export const CATEGORY_COLORS: Record<ExpenseCategory, string> = {
  Transport: '#0D9488',
  Accommodation: '#0F172A',
  Food: '#F59E0B',
  Activities: '#0284C7',
  Shopping: '#8B5CF6',
  Miscellaneous: '#64748B',
};

export function formatInr(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function formatTripAmount(amountInr: number, trip: Trip): string {
  const inr = formatInr(amountInr);
  if (trip.currencyCode === 'JPY') {
    const jpy = Math.round(amountInr * 1.8).toLocaleString('en-US');
    return `${inr} (¥${jpy})`;
  }
  return inr;
}

export function computeTripStats(trip: Trip) {
  const planned = EXPENSE_CATEGORIES.reduce(
    (sum, cat) => sum + (trip.categoryBudgets[cat] || 0),
    0
  );
  const actualSpent = trip.expenses.reduce((sum, e) => sum + e.amount, 0);
  const remaining = trip.totalBudget - actualSpent;
  const percentUsed =
    trip.totalBudget > 0
      ? Math.round((actualSpent / trip.totalBudget) * 1000) / 10
      : 0;

  return {
    totalBudget: trip.totalBudget,
    plannedEstimate: planned,
    actualSpent,
    remainingBudget: remaining,
    percentUsed,
    isNearOrOverLimit: percentUsed >= 85,
  };
}

export const INITIAL_TRIPS: Trip[] = [
  {
    id: 'trip-goa',
    title: 'Goa Coastal Escape',
    destination: 'North & South Goa',
    countryOrState: 'Goa, India',
    scope: 'Domestic',
    status: 'Upcoming',
    startDate: '18 Jul 2026',
    endDate: '21 Jul 2026',
    durationDays: 4,
    currencyCode: 'INR',
    totalBudget: 35000,
    categoryBudgets: {
      Transport: 8500,
      Accommodation: 12000,
      Food: 6500,
      Activities: 4500,
      Shopping: 2000,
      Miscellaneous: 1500,
    },
    coverTheme: 'goa',
    weatherLabel: '28°C · Warm Coastal & Light Showers (Sample Guidance)',
    tripNotes:
      'Carry light cottons and a waterproof sling for afternoon monsoon drizzles. Confirm scooter helmet lock before Palolem ride.',
    itinerary: [
      {
        dayNumber: 1,
        dateLabel: '18 Jul · Arrival & North Coast',
        themeTitle: 'Check-in, Fort Aguada & Sunset Dinner',
        assignedOutfitId: 'outfit-coastal',
        activities: [
          {
            id: 'goa-d1-1',
            time: '10:30',
            title: 'Arrive at Madgaon & Check-in at Boutique Stay',
            location: 'Candolim Beach Road',
            category: 'Transit',
            estimatedCost: 1200,
            notes: 'Pre-booked cab pickup from station.',
          },
          {
            id: 'goa-d1-2',
            time: '13:15',
            title: 'Artjuna Garden Cafe Brunch',
            location: 'Anjuna',
            category: 'Food & Cafe',
            estimatedCost: 650,
            notes: 'Try the shakshuka and cold brew.',
          },
          {
            id: 'goa-d1-3',
            time: '16:30',
            title: 'Fort Aguada & Sinquerim Lighthouse Walk',
            location: 'Sinquerim',
            category: 'Sightseeing',
            estimatedCost: 300,
            notes: 'Best sea breeze before 6 PM.',
          },
          {
            id: 'goa-d1-4',
            time: '19:30',
            title: 'Cliffside Seafood Dinner at Thalassa',
            location: 'Siolim',
            category: 'Food & Cafe',
            estimatedCost: 1850,
            notes: 'Table reserved under group name.',
          },
        ],
      },
      {
        dayNumber: 2,
        dateLabel: '19 Jul · Heritage & Spice Trail',
        themeTitle: 'Fontainhas Latin Quarter & Dudhsagar Route',
        assignedOutfitId: 'outfit-heritage',
        activities: [
          {
            id: 'goa-d2-1',
            time: '08:30',
            title: 'Dudhsagar Falls Jeep & Forest Trail',
            location: 'Mollem National Park',
            category: 'Adventure',
            estimatedCost: 1600,
            notes: 'Wear quick-dry footwear.',
          },
          {
            id: 'goa-d2-2',
            time: '14:30',
            title: 'Traditional Goan Thali Lunch',
            location: 'Ponda Spice Farm',
            category: 'Food & Cafe',
            estimatedCost: 750,
          },
          {
            id: 'goa-d2-3',
            time: '17:30',
            title: 'Fontainhas Heritage Walk & Panjim Bakery',
            location: 'Panjim',
            category: 'Culture',
            estimatedCost: 450,
          },
        ],
      },
      {
        dayNumber: 3,
        dateLabel: '20 Jul · South Goa Coves',
        themeTitle: 'Palolem Kayaking & Quiet Cove Sunset',
        assignedOutfitId: 'outfit-evening',
        activities: [
          {
            id: 'goa-d3-1',
            time: '09:30',
            title: 'Morning Backwater Kayaking',
            location: 'Palolem Beach',
            category: 'Adventure',
            estimatedCost: 1200,
          },
          {
            id: 'goa-d3-2',
            time: '13:00',
            title: 'Beach Shack Lunch & Hammock Break',
            location: 'Agonda Cove',
            category: 'Relax',
            estimatedCost: 900,
          },
          {
            id: 'goa-d3-3',
            time: '18:00',
            title: 'Cabo de Rama Sunset Viewpoint',
            location: 'Canacona',
            category: 'Sightseeing',
            estimatedCost: 250,
          },
        ],
      },
    ],
    expenses: [
      { id: 'exp-g1', title: 'Train & Cab to Madgaon', category: 'Transport', amount: 5200, date: '2026-07-10', note: 'Confirmed e-ticket' },
      { id: 'exp-g2', title: 'Candolim Boutique Stay Deposit', category: 'Accommodation', amount: 8400, date: '2026-07-11', note: '3 nights advance' },
      { id: 'exp-g3', title: 'Scooter Rental (3 Days)', category: 'Transport', amount: 1500, date: '2026-07-12' },
      { id: 'exp-g4', title: 'Thalassa Cliffside Dinner', category: 'Food', amount: 1850, date: '2026-07-18' },
      { id: 'exp-g5', title: 'Palolem Backwater Kayaking', category: 'Activities', amount: 1200, date: '2026-07-19' },
      { id: 'exp-g6', title: 'Dudhsagar Jeep Safari Booking', category: 'Activities', amount: 1600, date: '2026-07-19' },
      { id: 'exp-g7', title: 'Artjuna Cafe Brunch', category: 'Food', amount: 650, date: '2026-07-18' },
      { id: 'exp-g8', title: 'Mapusa Market Handicrafts', category: 'Shopping', amount: 450, date: '2026-07-19' },
      { id: 'exp-g9', title: 'Sunscreen & Waterproof Dry Bag', category: 'Miscellaneous', amount: 300, date: '2026-07-14' },
      { id: 'exp-g10', title: 'Local Ferry & Fuel Top-up', category: 'Transport', amount: 250, date: '2026-07-20' },
    ],
    packingList: [
      { id: 'pk-g1', label: 'Linen short-sleeve shirts (3)', group: 'Clothing', packed: true },
      { id: 'pk-g2', label: 'Breathable cotton shorts (2)', group: 'Clothing', packed: true },
      { id: 'pk-g3', label: 'Packable rain poncho', group: 'Clothing', packed: false },
      { id: 'pk-g4', label: 'Waterproof grip sandals', group: 'Footwear', packed: true },
      { id: 'pk-g5', label: 'Lightweight canvas sneakers', group: 'Footwear', packed: true },
      { id: 'pk-g6', label: 'Polarized sunglasses', group: 'Accessories', packed: true },
      { id: 'pk-g7', label: 'Waterproof phone pouch', group: 'Accessories', packed: false },
      { id: 'pk-g8', label: 'SPF 50 sunscreen', group: 'Essentials', packed: true },
      { id: 'pk-g9', label: 'Power bank & USB-C cable', group: 'Essentials', packed: true },
      { id: 'pk-g10', label: 'Driving license & ID copy', group: 'Essentials', packed: true },
    ],
  },
  {
    id: 'trip-kyoto',
    title: 'Kyoto & Tokyo Autumn Trail',
    destination: 'Kyoto & Tokyo',
    countryOrState: 'Japan',
    scope: 'International',
    status: 'Upcoming',
    startDate: '12 Nov 2026',
    endDate: '17 Nov 2026',
    durationDays: 6,
    currencyCode: 'JPY',
    secondaryRateNote: '1 INR ≈ 1.80 JPY (Sample Rate)',
    totalBudget: 145000,
    categoryBudgets: {
      Transport: 68000,
      Accommodation: 36000,
      Food: 16000,
      Activities: 12000,
      Shopping: 8000,
      Miscellaneous: 5000,
    },
    coverTheme: 'kyoto',
    weatherLabel: '14°C · Crisp Autumn Foliage (Sample Guidance)',
    tripNotes:
      'Activate ICOCA/Suica transit card on arrival. Reserve Shinkansen oversized luggage seats early.',
    itinerary: [
      {
        dayNumber: 1,
        dateLabel: '12 Nov · Kyoto Shrines',
        themeTitle: 'Fushimi Inari Dawn & Gion Evening',
        assignedOutfitId: 'outfit-heritage',
        activities: [
          {
            id: 'kyo-d1-1',
            time: '07:30',
            title: 'Fushimi Inari Taisha Torii Hike',
            location: 'Fushimi Ward, Kyoto',
            category: 'Culture',
            estimatedCost: 0,
            notes: 'Arrive before 8 AM to avoid crowds.',
          },
          {
            id: 'kyo-d1-2',
            time: '12:30',
            title: 'Nishiki Market Tasting Walk',
            location: 'Nakagyo Ward',
            category: 'Food & Cafe',
            estimatedCost: 1800,
          },
          {
            id: 'kyo-d1-3',
            time: '17:30',
            title: 'Gion Hanamikoji Lantern Stroll',
            location: 'Gion District',
            category: 'Sightseeing',
            estimatedCost: 1200,
          },
        ],
      },
      {
        dayNumber: 2,
        dateLabel: '13 Nov · Arashiyama Bamboo',
        themeTitle: 'Bamboo Grove, River Boat & Matcha',
        assignedOutfitId: 'outfit-trek',
        activities: [
          {
            id: 'kyo-d2-1',
            time: '08:00',
            title: 'Arashiyama Bamboo Grove & Tenryu-ji',
            location: 'Arashiyama',
            category: 'Sightseeing',
            estimatedCost: 900,
          },
          {
            id: 'kyo-d2-2',
            time: '13:00',
            title: 'Tofu Kaiseki Lunch by Katsura River',
            location: 'Arashiyama',
            category: 'Food & Cafe',
            estimatedCost: 2400,
          },
          {
            id: 'kyo-d2-3',
            time: '16:30',
            title: 'Kiyomizu-dera Autumn Illumination',
            location: 'Higashiyama',
            category: 'Culture',
            estimatedCost: 850,
          },
        ],
      },
      {
        dayNumber: 3,
        dateLabel: '14 Nov · Shinkansen to Tokyo',
        themeTitle: 'Bullet Train, Shibuya Sky & Ramen Alley',
        assignedOutfitId: 'outfit-evening',
        activities: [
          {
            id: 'kyo-d3-1',
            time: '09:15',
            title: 'Nozomi Shinkansen to Tokyo Station',
            location: 'Kyoto → Tokyo',
            category: 'Transit',
            estimatedCost: 7800,
          },
          {
            id: 'kyo-d3-2',
            time: '14:30',
            title: 'TeamLab Planets Digital Art Museum',
            location: 'Toyosu, Tokyo',
            category: 'Adventure',
            estimatedCost: 2600,
          },
          {
            id: 'kyo-d3-3',
            time: '19:00',
            title: 'Shinjuku Omoide Yokocho Dinner',
            location: 'Shinjuku',
            category: 'Food & Cafe',
            estimatedCost: 1900,
          },
        ],
      },
    ],
    expenses: [
      { id: 'exp-k1', title: 'Return International Airfare', category: 'Transport', amount: 48000, date: '2026-09-15' },
      { id: 'exp-k2', title: 'JR Pass & Shinkansen Reservation', category: 'Transport', amount: 16500, date: '2026-10-01' },
      { id: 'exp-k3', title: 'Kyoto Machiya & Shinjuku Hotel', category: 'Accommodation', amount: 24000, date: '2026-10-05' },
      { id: 'exp-k4', title: 'Nishiki Market & Ramen Alley Food', category: 'Food', amount: 4200, date: '2026-11-12' },
      { id: 'exp-k5', title: 'TeamLab Planets & Shrine Entries', category: 'Activities', amount: 3500, date: '2026-11-14' },
      { id: 'exp-k6', title: 'Gion Matcha & Ceramic Souvenirs', category: 'Shopping', amount: 1400, date: '2026-11-13' },
      { id: 'exp-k7', title: 'eSIM Data & Pocket Wi-Fi', category: 'Miscellaneous', amount: 900, date: '2026-11-10' },
    ],
    packingList: [
      { id: 'pk-k1', label: 'Merino thermal base layers (2)', group: 'Clothing', packed: true },
      { id: 'pk-k2', label: 'Packable down jacket', group: 'Clothing', packed: true },
      { id: 'pk-k3', label: 'Cushioned walking sneakers', group: 'Footwear', packed: true },
      { id: 'pk-k4', label: 'Slip-on socks for temple visits', group: 'Footwear', packed: false },
      { id: 'pk-k5', label: 'Universal Japan Type-A adapter', group: 'Essentials', packed: true },
      { id: 'pk-k6', label: 'Passport & coin pouch for yen', group: 'Essentials', packed: true },
    ],
  },
  {
    id: 'trip-jaipur',
    title: 'Jaipur Heritage Weekend',
    destination: 'Jaipur Pink City',
    countryOrState: 'Rajasthan, India',
    scope: 'Domestic',
    status: 'Completed',
    startDate: '14 Feb 2026',
    endDate: '16 Feb 2026',
    durationDays: 3,
    currencyCode: 'INR',
    totalBudget: 22000,
    categoryBudgets: {
      Transport: 4000,
      Accommodation: 9000,
      Food: 3500,
      Activities: 2500,
      Shopping: 2200,
      Miscellaneous: 800,
    },
    coverTheme: 'jaipur',
    weatherLabel: '22°C · Pleasant Dry Winter (Sample Guidance)',
    tripNotes:
      'Composite monument ticket saved entry time at Amber Fort, Hawa Mahal, and Jantar Mantar.',
    itinerary: [
      {
        dayNumber: 1,
        dateLabel: '14 Feb · Forts & Sunset',
        themeTitle: 'Amber Fort & Nahargarh Viewpoint',
        assignedOutfitId: 'outfit-heritage',
        activities: [
          { id: 'jai-d1-1', time: '09:00', title: 'Amber Fort & Sheesh Mahal Tour', location: 'Amer', category: 'Culture', estimatedCost: 700 },
          { id: 'jai-d1-2', time: '13:30', title: '1135 AD Courtyard Lunch', location: 'Amer Fort', category: 'Food & Cafe', estimatedCost: 1400 },
          { id: 'jai-d1-3', time: '17:30', title: 'Nahargarh Fort Sunset Over Pink City', location: 'Aravalli Ridge', category: 'Sightseeing', estimatedCost: 400 },
        ],
      },
      {
        dayNumber: 2,
        dateLabel: '15 Feb · Walled City & Bazaars',
        themeTitle: 'Hawa Mahal, City Palace & Johari Bazaar',
        assignedOutfitId: 'outfit-heritage',
        activities: [
          { id: 'jai-d2-1', time: '08:30', title: 'Hawa Mahal & Wind View Cafe', location: 'Badi Chaupar', category: 'Sightseeing', estimatedCost: 500 },
          { id: 'jai-d2-2', time: '11:00', title: 'City Palace & Jantar Mantar', location: 'Old City', category: 'Culture', estimatedCost: 900 },
          { id: 'jai-d2-3', time: '16:30', title: 'Johari & Bapu Bazaar Craft Walk', location: 'Johari Bazaar', category: 'Culture', estimatedCost: 1500 },
        ],
      },
      {
        dayNumber: 3,
        dateLabel: '16 Feb · Stepwells & Return',
        themeTitle: 'Panna Meena Ka Kund & Shatabdi Return',
        assignedOutfitId: 'outfit-evening',
        activities: [
          { id: 'jai-d3-1', time: '08:30', title: 'Panna Meena Stepwell Photo Stop', location: 'Amer', category: 'Sightseeing', estimatedCost: 0 },
          { id: 'jai-d3-2', time: '12:00', title: 'Lassiwala & Kachori Tasting', location: 'MI Road', category: 'Food & Cafe', estimatedCost: 450 },
          { id: 'jai-d3-3', time: '17:45', title: 'Shatabdi Express Departure', location: 'Jaipur Junction', category: 'Transit', estimatedCost: 1700 },
        ],
      },
    ],
    expenses: [
      { id: 'exp-j1', title: 'Shatabdi Express Round Trip', category: 'Transport', amount: 3400, date: '2026-02-01' },
      { id: 'exp-j2', title: 'Haveli Heritage Stay (2 Nights)', category: 'Accommodation', amount: 8800, date: '2026-02-14' },
      { id: 'exp-j3', title: 'Chokhi Dhani & Rooftop Thalis', category: 'Food', amount: 3200, date: '2026-02-15' },
      { id: 'exp-j4', title: 'Composite Fort Tickets & Guide', category: 'Activities', amount: 2100, date: '2026-02-14' },
      { id: 'exp-j5', title: 'Johari Bazaar Block Prints & Mojris', category: 'Shopping', amount: 2600, date: '2026-02-15' },
      { id: 'exp-j6', title: 'Auto-rickshaws & Entry Tips', category: 'Miscellaneous', amount: 700, date: '2026-02-16' },
    ],
    packingList: [
      { id: 'pk-j1', label: 'Cotton kurta & breathable trousers', group: 'Clothing', packed: true },
      { id: 'pk-j2', label: 'Light evening shawl', group: 'Clothing', packed: true },
      { id: 'pk-j3', label: 'Comfortable walking loafers', group: 'Footwear', packed: true },
      { id: 'pk-j4', label: 'Sun hat & sunglasses', group: 'Accessories', packed: true },
      { id: 'pk-j5', label: 'Reusable water bottle', group: 'Essentials', packed: true },
    ],
  },
];

export const SAMPLE_DESTINATIONS: Destination[] = [
  {
    id: 'dest-goa',
    name: 'Goa Coast & Latin Quarter',
    region: 'Goa, India',
    scope: 'Domestic',
    shortDescription:
      'Golden coves, Portuguese heritage lanes in Fontainhas, spice plantations, and calm backwater kayaking.',
    highlights: ['Fontainhas Heritage Quarter', 'Palolem Kayaking', 'Dudhsagar Forest Trail', 'Agonda Sunset Coves'],
    suitableSeasons: ['Winter', 'Monsoon', 'Summer'],
    interests: ['Beach', 'Heritage', 'Nature'],
    idealDurationDays: 4,
    estimatedCostInr: 35000,
    travelStyle: 'Relaxed Coastal & Food',
    coverTheme: 'goa',
    weatherSummary: '26–31°C · Coastal breeze; lush green in Monsoon',
  },
  {
    id: 'dest-munnar',
    name: 'Munnar Misty Tea Highlands',
    region: 'Kerala, India',
    scope: 'Domestic',
    shortDescription:
      'Emerald tea terraces, misty monsoon waterfalls, cardamom forests, and scenic ridge viewpoints.',
    highlights: ['Kolukkumalai Sunrise', 'Eravikulam Shola Trails', 'Tea Museum Tasting', 'Mattupetty Echo Point'],
    suitableSeasons: ['Monsoon', 'Winter'],
    interests: ['Nature', 'Adventure'],
    idealDurationDays: 3,
    estimatedCostInr: 24000,
    travelStyle: 'Scenic Nature Retreat',
    coverTheme: 'munnar',
    weatherSummary: '16–22°C · Cool mist & lush monsoon showers',
  },
  {
    id: 'dest-manali',
    name: 'Manali & Solang Snow Trails',
    region: 'Himachal Pradesh, India',
    scope: 'Domestic',
    shortDescription:
      'Alpine pine valleys, snow-dusted passes via Atal Tunnel, cozy wooden cafes, and mountain treks.',
    highlights: ['Solang Valley Snow Play', 'Sissu Lake via Atal Tunnel', 'Old Manali Cafes', 'Jogini Waterfall Hike'],
    suitableSeasons: ['Winter', 'Summer'],
    interests: ['Adventure', 'Nature'],
    idealDurationDays: 5,
    estimatedCostInr: 32000,
    travelStyle: 'Active Mountain & Cafes',
    coverTheme: 'manali',
    weatherSummary: '2–14°C · Crisp alpine air & winter snow',
  },
  {
    id: 'dest-andaman',
    name: 'Havelock & Neil Coral Islands',
    region: 'Andaman & Nicobar, India',
    scope: 'Domestic',
    shortDescription:
      'Turquoise lagoons, Radhanagar white sands, beginner scuba dives, and bioluminescent kayaking.',
    highlights: ['Radhanagar Beach Sunset', 'Elephant Beach Snorkeling', 'Neil Natural Coral Bridge', 'Cellular Jail Light Show'],
    suitableSeasons: ['Summer', 'Winter'],
    interests: ['Beach', 'Adventure', 'Nature'],
    idealDurationDays: 5,
    estimatedCostInr: 54000,
    travelStyle: 'Island Hopping & Diving',
    coverTheme: 'andaman',
    weatherSummary: '25–30°C · Clear turquoise visibility',
  },
  {
    id: 'dest-jaipur',
    name: 'Jaipur Royal Forts & Bazaars',
    region: 'Rajasthan, India',
    scope: 'Domestic',
    shortDescription:
      'Sandstone palaces, hillside forts, geometric stepwells, and vibrant textile & craft markets.',
    highlights: ['Amber Fort & Sheesh Mahal', 'Hawa Mahal Morning Light', 'Panna Meena Stepwell', 'Johari Bazaar Crafts'],
    suitableSeasons: ['Winter', 'Autumn'],
    interests: ['Heritage', 'City'],
    idealDurationDays: 3,
    estimatedCostInr: 22000,
    travelStyle: 'Culture, Architecture & Food',
    coverTheme: 'jaipur',
    weatherSummary: '15–25°C · Sunny dry winter days',
  },
  {
    id: 'dest-udaipur',
    name: 'Udaipur Lake Palaces',
    region: 'Rajasthan, India',
    scope: 'Domestic',
    shortDescription:
      'Monsoon-fed lakes, white marble ghats, rooftop thalis, and tranquil Aravalli hill sunsets.',
    highlights: ['Lake Pichola Boat Ride', 'City Palace Museum', 'Monsoon Palace Ridge', 'Ambrai Ghat Evening'],
    suitableSeasons: ['Monsoon', 'Winter'],
    interests: ['Heritage', 'Nature'],
    idealDurationDays: 3,
    estimatedCostInr: 26000,
    travelStyle: 'Slow Lakeside Heritage',
    coverTheme: 'udaipur',
    weatherSummary: '20–28°C · Breezy lakeside evenings',
  },
  {
    id: 'dest-kyoto',
    name: 'Kyoto & Tokyo Rail Loop',
    region: 'Honshu, Japan',
    scope: 'International',
    shortDescription:
      'Ancient torii shrines and bamboo groves paired with Tokyo neon neighborhoods and Shinkansen transit.',
    highlights: ['Fushimi Inari Dawn', 'Arashiyama Bamboo Grove', 'Shinkansen Bullet Train', 'TeamLab Planets Tokyo'],
    suitableSeasons: ['Autumn', 'Winter'],
    interests: ['Heritage', 'City', 'Nature'],
    idealDurationDays: 6,
    estimatedCostInr: 145000,
    travelStyle: 'High-Speed Culture & Culinary',
    coverTheme: 'kyoto',
    weatherSummary: '10–17°C · Crisp autumn maple foliage',
  },
  {
    id: 'dest-singapore',
    name: 'Singapore Garden City Break',
    region: 'Singapore',
    scope: 'International',
    shortDescription:
      'Futuristic sky gardens, hawker food centres, Sentosa beaches, and seamless MRT urban exploring.',
    highlights: ['Gardens by the Bay Supertrees', 'Maxwell Hawker Centre', 'Sentosa Coastal Walk', 'Jewel Rain Vortex'],
    suitableSeasons: ['Summer', 'Winter', 'Autumn'],
    interests: ['City', 'Beach', 'Nature'],
    idealDurationDays: 4,
    estimatedCostInr: 92000,
    travelStyle: 'Clean Urban & Family Friendly',
    coverTheme: 'singapore',
    weatherSummary: '27–31°C · Tropical urban sunshine',
  },
];

export const SEASONAL_COLLECTIONS: Array<{
  id: string;
  title: string;
  subtitle: string;
  season: SeasonTag;
  coverTheme: CoverTheme;
  samplePlaces: string;
}> = [
  {
    id: 'col-monsoon',
    title: 'Monsoon Escapes',
    subtitle: 'Misty tea hills, lakeside ghats & lush spice trails',
    season: 'Monsoon',
    coverTheme: 'munnar',
    samplePlaces: 'Munnar · Udaipur · Goa',
  },
  {
    id: 'col-winter',
    title: 'Winter Trips',
    subtitle: 'Snow-dusted passes, heritage forts & crisp trails',
    season: 'Winter',
    coverTheme: 'manali',
    samplePlaces: 'Manali · Jaipur · Kyoto',
  },
  {
    id: 'col-summer',
    title: 'Summer Beaches',
    subtitle: 'Turquoise lagoons, coastal coves & island dives',
    season: 'Summer',
    coverTheme: 'andaman',
    samplePlaces: 'Andaman · Goa · Singapore',
  },
];

export const OUTFIT_SUGGESTIONS: OutfitSuggestion[] = [
  {
    id: 'outfit-coastal',
    title: 'Breezy Coastal & Waterfront',
    activityType: 'Coastal / Beach',
    weatherMatch: 'Warm / Humid (26–31°C)',
    items: [
      'Linen camp-collar shirt or airy cotton tee',
      'Quick-dry chino or drawstring shorts',
      'Waterproof grip sandals + polarized sunglasses',
      'Foldable sun cap & waterproof dry sling',
    ],
    packingGroupItems: [
      { label: 'Linen short-sleeve shirt', group: 'Clothing' },
      { label: 'Waterproof grip sandals', group: 'Footwear' },
      { label: 'Polarized sunglasses', group: 'Accessories' },
    ],
    accentColor: '#0D9488',
  },
  {
    id: 'outfit-heritage',
    title: 'Heritage Walk & Temple Modest',
    activityType: 'Heritage & Sightseeing',
    weatherMatch: 'Mild / Sunny (18–26°C)',
    items: [
      'Breathable cotton overshirt or kurta',
      'Relaxed-fit travel trousers / culottes',
      'Cushioned slip-on walking shoes (easy temple removal)',
      'Crossbody daypack + UV sunglasses',
    ],
    packingGroupItems: [
      { label: 'Breathable cotton overshirt', group: 'Clothing' },
      { label: 'Cushioned slip-on sneakers', group: 'Footwear' },
      { label: 'Crossbody anti-theft sling', group: 'Accessories' },
    ],
    accentColor: '#0284C7',
  },
  {
    id: 'outfit-trek',
    title: 'Trail, Waterfall & Active Transit',
    activityType: 'Nature & Trekking',
    weatherMatch: 'Cool / Mist / Light Rain (12–22°C)',
    items: [
      'Moisture-wicking athletic tee + packable windbreaker',
      'Stretchable trail joggers',
      'High-traction trail sneakers & crew socks',
      'Refillable bottle + microfibre towel',
    ],
    packingGroupItems: [
      { label: 'Packable windbreaker / rain shell', group: 'Clothing' },
      { label: 'High-traction trail sneakers', group: 'Footwear' },
      { label: 'Microfibre quick-dry towel', group: 'Essentials' },
    ],
    accentColor: '#16A34A',
  },
  {
    id: 'outfit-evening',
    title: 'Smart Casual Sunset & Dinner',
    activityType: 'Evening Dinner',
    weatherMatch: 'Breezy Evening (16–24°C)',
    items: [
      'Wrinkle-resistant knit polo or midi dress',
      'Light cardigan or denim overshirt',
      'Clean minimalist loafers or sandals',
      'Compact power bank & card wallet',
    ],
    packingGroupItems: [
      { label: 'Light evening cardigan / overshirt', group: 'Clothing' },
      { label: 'Minimalist evening loafers', group: 'Footwear' },
      { label: 'Compact card wallet', group: 'Essentials' },
    ],
    accentColor: '#F59E0B',
  },
];
