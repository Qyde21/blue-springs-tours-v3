export type Review = {
  id: number;
  name: string;
  country: string;
  rating: number;
  date: string;
  text: string;
};

export type Tour = {
  id: number;
  slug: string;
  title: string;
  category: 'safari' | 'mountain' | 'coastal';
  image: string;
  gallery: string[];
  price: string;
  priceNum: number;
  date: string;
  availableDates: string[];
  rating: string;
  reviewCount: number;
  location: string;
  duration: string;
  groupSize: string;
  difficulty: string;
  summary: string;
  itinerary: { day: string; title: string; description: string }[];
  includes: string[];
  excludes: string[];
  bestTime: string;
  reviews: Review[];
  seatsLeft?: number;
};

export const defaultTours: Tour[] = [
  {
    id: 1,
    slug: 'savanna-wildlife-safari',
    title: 'Savanna Wildlife Safari',
    category: 'safari',
    image: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=800&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1534567153574-2b12153a87f0?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1523805009345-7448845a9e53?auto=format&fit=crop&w=1200&q=80',
    ],
    price: '$1,200',
    priceNum: 1200,
    date: '2026-08-14',
    availableDates: ['2026-08-14', '2026-08-28', '2026-09-11', '2026-09-25', '2026-10-09'],
    rating: '4.9',
    reviewCount: 128,
    location: 'Maasai Mara',
    duration: '3 days / 2 nights',
    groupSize: 'Max 6 guests',
    difficulty: 'Easy',
    seatsLeft: 4,
    summary:
      'Witness the great migration drama across the Maasai Mara plains. Morning and evening game drives with a local guide, sundowners on the savanna, and nights under a sky full of stars.',
    itinerary: [
      { day: 'Day 1', title: 'Nairobi to Maasai Mara', description: 'Scenic drive or short flight into the Mara. Afternoon game drive and welcome dinner at camp.' },
      { day: 'Day 2', title: 'Full-day game drives', description: 'Dawn and dusk drives focusing on big cats, elephants, and migration herds. Optional balloon safari (extra).' },
      { day: 'Day 3', title: 'Final drive & return', description: 'Early morning drive, breakfast, then transfer back to Nairobi with packed memories and photos.' },
    ],
    includes: ['Park entry fees', 'Full-board accommodation', 'Game drives in 4x4 with pop-up roof', 'Professional local guide', 'Bottled water on drives'],
    excludes: ['International flights', 'Travel insurance', 'Tips', 'Alcoholic drinks', 'Balloon safari'],
    bestTime: 'Jul – Oct (migration); year-round for resident wildlife',
    reviews: [
      { id: 1, name: 'Sarah M.', country: 'UK', rating: 5, date: 'Jun 2025', text: 'Saw lions, elephants, and a cheetah kill on day two. Guide was exceptional — patient and full of knowledge.' },
      { id: 2, name: 'James K.', country: 'Kenya', rating: 5, date: 'May 2025', text: 'Perfect small group size. Felt exclusive without being overpriced. Will book again for the migration.' },
    ],
  },
  {
    id: 2,
    slug: 'mountain-peak-trekking',
    title: 'Mountain Peak Trekking',
    category: 'mountain',
    image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1454496522488-7a8e488e8606?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1486870591958-9b9d0d1c2df1?auto=format&fit=crop&w=1200&q=80',
    ],
    price: '$950',
    priceNum: 950,
    date: '2026-08-22',
    availableDates: ['2026-08-22', '2026-09-05', '2026-09-19', '2026-10-03'],
    rating: '4.8',
    reviewCount: 86,
    location: 'Mount Kenya',
    duration: '4 days / 3 nights',
    groupSize: 'Max 8 guests',
    difficulty: 'Moderate',
    seatsLeft: 6,
    summary: 'Trek through bamboo forests and alpine moorland toward Point Lenana. Porters, cooks, and mountain guides included so you focus on the views and the summit.',
    itinerary: [
      { day: 'Day 1', title: 'Naro Moru to Met Station', description: 'Transfer from Nairobi, short hike to the first hut, acclimatisation walk.' },
      { day: 'Day 2', title: "Met Station to Mackinder's Camp", description: 'Ascend through forest into the moorland. Lunch en route, arrive mid-afternoon.' },
      { day: 'Day 3', title: 'Summit attempt – Point Lenana', description: 'Pre-dawn start for sunrise at 4,985 m. Descend to camp for a well-earned rest.' },
      { day: 'Day 4', title: 'Descend & return to Nairobi', description: 'Hike out, celebrate with a late lunch, transfer back to the city.' },
    ],
    includes: ['Park fees & camping fees', 'Mountain guide, cook & porters', 'All meals on the mountain', 'Hut / tent accommodation', 'Return transfer from Nairobi'],
    excludes: ['Sleeping bag hire', 'Personal gear', 'Tips', 'Travel insurance'],
    bestTime: 'Jan – Mar and Jul – Oct (clearest skies)',
    reviews: [
      { id: 1, name: 'Elena R.', country: 'Spain', rating: 5, date: 'Mar 2025', text: 'Challenging but incredibly well organised. Summit sunrise was unforgettable.' },
      { id: 2, name: 'David O.', country: 'Kenya', rating: 4, date: 'Feb 2025', text: 'Strong team of porters and a guide who knew every plant and peak. Highly recommend.' },
    ],
  },
  {
    id: 3,
    slug: 'coastal-blue-waters',
    title: 'Coastal Blue Waters',
    category: 'coastal',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1559128010-7c1ad6e1b6a5?auto=format&fit=crop&w=1200&q=80',
    ],
    price: '$1,500',
    priceNum: 1500,
    date: '2026-09-04',
    availableDates: ['2026-09-04', '2026-09-18', '2026-10-02', '2026-10-16'],
    rating: '5.0',
    reviewCount: 64,
    location: 'Diani Beach',
    duration: '4 days / 3 nights',
    groupSize: 'Max 10 guests',
    difficulty: 'Easy',
    seatsLeft: 8,
    summary: 'White sand, turquoise water, and Swahili coastal culture. Snorkelling, dhow sailing, and time to slow down in one of East Africa’s finest beach destinations.',
    itinerary: [
      { day: 'Day 1', title: 'Arrival in Diani', description: 'Transfer from Ukunda or Mombasa. Beach time and seafood dinner.' },
      { day: 'Day 2', title: 'Snorkel & reef', description: 'Boat to the reef for snorkelling. Optional diving for certified divers.' },
      { day: 'Day 3', title: 'Dhow & village', description: 'Traditional dhow sail and a gentle visit to a local village and market.' },
      { day: 'Day 4', title: 'Leisure & departure', description: 'Free morning on the beach, then transfer to the airport or next stop.' },
    ],
    includes: ['Beach hotel (half board)', 'Snorkelling trip', 'Dhow sailing experience', 'Airport / airstrip transfers', 'Guided village visit'],
    excludes: ['Flights to the coast', 'Diving certification courses', 'Spa treatments', 'Tips'],
    bestTime: 'Dec – Mar and Jul – Oct (best weather and water clarity)',
    reviews: [
      { id: 1, name: 'Amina H.', country: 'UAE', rating: 5, date: 'Jan 2025', text: 'The dhow sunset sail was pure magic. Hotel was comfortable and the team very attentive.' },
      { id: 2, name: 'Tom W.', country: 'Australia', rating: 5, date: 'Dec 2024', text: 'Perfect mix of adventure and relaxation. Snorkelling exceeded expectations.' },
    ],
  },
  {
    id: 4,
    slug: 'rift-valley-lakes-explorer',
    title: 'Rift Valley Lakes Explorer',
    category: 'safari',
    image: 'https://images.unsplash.com/photo-1534567153574-2b12153a87f0?auto=format&fit=crop&w=800&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1534567153574-2b12153a87f0?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?auto=format&fit=crop&w=1200&q=80',
    ],
    price: '$1,100',
    priceNum: 1100,
    date: '2026-09-12',
    availableDates: ['2026-09-12', '2026-09-26', '2026-10-10', '2026-10-24'],
    rating: '4.7',
    reviewCount: 52,
    location: 'Lake Nakuru',
    duration: '2 days / 1 night',
    groupSize: 'Max 6 guests',
    difficulty: 'Easy',
    seatsLeft: 5,
    summary: 'Flamingos, rhino, and dramatic Rift Valley escarpments. A compact safari ideal for a long weekend from Nairobi.',
    itinerary: [
      { day: 'Day 1', title: 'Nairobi to Lake Nakuru', description: 'Morning departure, game drive on arrival, overnight at a lodge overlooking the lake.' },
      { day: 'Day 2', title: 'Full morning in the park & return', description: 'Rhino and bird-focused drive, then scenic drive back to Nairobi.' },
    ],
    includes: ['Park fees', 'Lodge (full board)', 'Game drives', 'Professional guide', 'Return transfer from Nairobi'],
    excludes: ['Tips', 'Drinks', 'Travel insurance'],
    bestTime: 'Year-round; flamingos peak after rains',
    reviews: [
      { id: 1, name: 'Priya S.', country: 'India', rating: 5, date: 'Apr 2025', text: 'Saw both black and white rhino. Perfect short escape from the city.' },
    ],
  },
  {
    id: 5,
    slug: 'alpine-summit-expedition',
    title: 'Alpine Summit Expedition',
    category: 'mountain',
    image: 'https://images.unsplash.com/photo-1454496522488-7a8e488e8606?auto=format&fit=crop&w=800&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1454496522488-7a8e488e8606?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80',
    ],
    price: '$1,350',
    priceNum: 1350,
    date: '2026-09-18',
    availableDates: ['2026-09-18', '2026-10-02', '2026-10-16'],
    rating: '4.9',
    reviewCount: 41,
    location: 'Point Lenana',
    duration: '5 days / 4 nights',
    groupSize: 'Max 6 guests',
    difficulty: 'Challenging',
    seatsLeft: 3,
    summary: 'A longer, more gradual ascent of Mount Kenya for better acclimatisation and a higher success rate on Point Lenana.',
    itinerary: [
      { day: 'Day 1', title: 'Arrival & short hike', description: 'Transfer and gentle walk to the first camp.' },
      { day: 'Day 2–3', title: 'Ascent through zones', description: 'Bamboo, forest, then alpine moorland with rest and acclimatisation.' },
      { day: 'Day 4', title: 'Summit day', description: 'Early start for Point Lenana, then descend to a lower camp.' },
      { day: 'Day 5', title: 'Out and home', description: 'Final descent and transfer to Nairobi.' },
    ],
    includes: ['All park and camping fees', 'Guide, cook, porters', 'Meals on the mountain', 'Transfers', 'Emergency oxygen (as needed)'],
    excludes: ['Personal climbing gear', 'Tips', 'Insurance'],
    bestTime: 'Jan – Mar and Jul – Oct',
    reviews: [
      { id: 1, name: 'Mark T.', country: 'USA', rating: 5, date: 'Aug 2024', text: 'The extra day made all the difference. Felt strong on summit morning.' },
    ],
  },
  {
    id: 6,
    slug: 'swahili-coast-heritage',
    title: 'Swahili Coast Heritage',
    category: 'coastal',
    image: 'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=800&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
    ],
    price: '$890',
    priceNum: 890,
    date: '2026-09-26',
    availableDates: ['2026-09-26', '2026-10-10', '2026-10-24', '2026-11-07'],
    rating: '4.8',
    reviewCount: 37,
    location: 'Lamu Island',
    duration: '3 days / 2 nights',
    groupSize: 'Max 8 guests',
    difficulty: 'Easy',
    seatsLeft: 7,
    summary: 'UNESCO-listed Lamu Old Town, dhow culture, and quiet beaches. A heritage-focused coastal escape away from the crowds.',
    itinerary: [
      { day: 'Day 1', title: 'Arrive Lamu', description: 'Boat transfer, orientation walk through Old Town, rooftop dinner.' },
      { day: 'Day 2', title: 'Culture & coast', description: 'Museum, donkey streets, and an afternoon on Shela beach.' },
      { day: 'Day 3', title: 'Dhow & departure', description: 'Morning dhow, then flight or boat connection onward.' },
    ],
    includes: ['Boutique guesthouse', 'Breakfast daily', 'Guided Old Town walk', 'Dhow trip', 'Boat transfers on Lamu'],
    excludes: ['Flights to Lamu', 'Lunches & dinners (except welcome)', 'Tips'],
    bestTime: 'Dec – Mar and Jul – Oct',
    reviews: [
      { id: 1, name: 'Fatima A.', country: 'Kenya', rating: 5, date: 'Nov 2024', text: 'Lamu feels like another century. Guide made the history come alive.' },
    ],
  },
];

/** @deprecated use getTours() from tourStore for client-side with admin overrides */
export const tours = defaultTours;

export function getTourById(id: number, list: Tour[] = defaultTours): Tour | undefined {
  return list.find((t) => t.id === id);
}

export function getTourBySlug(slug: string, list: Tour[] = defaultTours): Tour | undefined {
  return list.find((t) => t.slug === slug);
}

export function formatDisplayDate(iso: string): string {
  try {
    const d = new Date(iso + 'T12:00:00');
    return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  } catch {
    return iso;
  }
}

export function bookingOptionsFrom(list: Tour[]): string[] {
  return list.map((t) => `${t.title} - ${t.price}`);
}

export const bookingOptions = bookingOptionsFrom(defaultTours);
