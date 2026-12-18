export type CollectionId = 'quality-street' | 'roses' | 'heroes' | 'celebrations';

export type Rating = 'love' | 'meh' | 'hate';

export interface Collection {
  id: CollectionId;
  name: string;
  shortName: string;
  maker: string;
  bgColor: string;
  textColor: string;
  eyebrowColor: string;
  accentColor: string;
  accentTextColor: string;
}

export interface Chocolate {
  id: string;
  collectionId: CollectionId;
  name: string;
  image: string;
}

export interface RatingMeta {
  key: Rating;
  emoji: string;
  label: string;
  shortLabel: string;
  stepNumber: number;
  suggestedMin: number;
  prompt: string;
  bgColor: string;
  textColor: string;
  score: number;
}

export const RATING_ORDER: Rating[] = ['love', 'meh', 'hate'];

export const RATING_META: Record<Rating, RatingMeta> = {
  love: {
    key: 'love',
    emoji: '😍',
    label: 'Favourites',
    shortLabel: 'LOVE',
    stepNumber: 1,
    suggestedMin: 5,
    prompt: 'Pick 5 or more favourites',
    bgColor: '#22e56b',
    textColor: '#0c0c0c',
    score: 2,
  },
  meh: {
    key: 'meh',
    emoji: '🫤',
    label: 'Take or leave',
    shortLabel: 'MEH',
    stepNumber: 2,
    suggestedMin: 3,
    prompt: 'Pick 3 or more you could take or leave (optional)',
    bgColor: '#ffe500',
    textColor: '#0c0c0c',
    score: 0,
  },
  hate: {
    key: 'hate',
    emoji: '🤢',
    label: 'Bottom of the tub',
    shortLabel: 'NOPE',
    stepNumber: 3,
    suggestedMin: 3,
    prompt: 'Pick 3 or more you leave behind (optional)',
    bgColor: '#ff4d2d',
    textColor: '#ffffff',
    score: -2,
  },
};

export const COLLECTIONS: Collection[] = [
  {
    id: 'quality-street',
    name: 'Quality Street',
    shortName: 'Quality St',
    maker: 'Nestlé',
    bgColor: '#73216D',
    textColor: '#ffffff',
    eyebrowColor: '#ffe500',
    accentColor: '#ffe500',
    accentTextColor: '#0c0c0c',
  },
  {
    id: 'roses',
    name: 'Roses',
    shortName: 'Roses',
    maker: 'Cadbury',
    bgColor: '#2077BC',
    textColor: '#ffffff',
    eyebrowColor: '#ffe500',
    accentColor: '#00d3c1',
    accentTextColor: '#0c0c0c',
  },
  {
    id: 'heroes',
    name: 'Heroes',
    shortName: 'Heroes',
    maker: 'Cadbury',
    bgColor: '#674898',
    textColor: '#ffffff',
    eyebrowColor: '#ffe500',
    accentColor: '#b7a6ff',
    accentTextColor: '#0c0c0c',
  },
  {
    id: 'celebrations',
    name: 'Celebrations',
    shortName: 'Celebrations',
    maker: 'Mars',
    bgColor: '#FE2E29',
    textColor: '#ffffff',
    eyebrowColor: '#ffe500',
    accentColor: '#ffe500',
    accentTextColor: '#0c0c0c',
  },
];

export const COLLECTION_BY_ID: Record<CollectionId, Collection> = Object.fromEntries(
  COLLECTIONS.map((c) => [c.id, c])
) as Record<CollectionId, Collection>;

function treatUrl(id: string): string {
  return `${import.meta.env.BASE_URL}treats/${id}.png`;
}

export const CHOCOLATES: Chocolate[] = [
  // Quality Street (11)
  { id: 'q0', collectionId: 'quality-street', name: 'Milk Choc Block', image: treatUrl('q0') },
  { id: 'q1', collectionId: 'quality-street', name: 'Fudge', image: treatUrl('q1') },
  { id: 'q2', collectionId: 'quality-street', name: 'Caramel Swirl', image: treatUrl('q2') },
  { id: 'q3', collectionId: 'quality-street', name: 'The Purple One', image: treatUrl('q3') },
  { id: 'q4', collectionId: 'quality-street', name: 'Toffee Finger', image: treatUrl('q4') },
  { id: 'q5', collectionId: 'quality-street', name: 'Toffee Penny', image: treatUrl('q5') },
  { id: 'q6', collectionId: 'quality-street', name: 'Orange Chocolate Crunch', image: treatUrl('q6') },
  { id: 'q7', collectionId: 'quality-street', name: 'Strawberry Delight', image: treatUrl('q7') },
  { id: 'q8', collectionId: 'quality-street', name: 'Orange Creme', image: treatUrl('q8') },
  { id: 'q9', collectionId: 'quality-street', name: 'The Green Triangle', image: treatUrl('q9') },
  { id: 'q10', collectionId: 'quality-street', name: 'Coconut Eclair', image: treatUrl('q10') },

  // Roses (9)
  { id: 'r0', collectionId: 'roses', name: 'Hazel Caramel', image: treatUrl('r0') },
  { id: 'r1', collectionId: 'roses', name: 'Hazel Whirl', image: treatUrl('r1') },
  { id: 'r2', collectionId: 'roses', name: 'Signature Truffle', image: treatUrl('r2') },
  { id: 'r3', collectionId: 'roses', name: 'Dreamy Strawberry', image: treatUrl('r3') },
  { id: 'r4', collectionId: 'roses', name: 'Creamy Orange', image: treatUrl('r4') },
  { id: 'r5', collectionId: 'roses', name: 'Golden Barrel', image: treatUrl('r5') },
  { id: 'r6', collectionId: 'roses', name: 'Country Fudge', image: treatUrl('r6') },
  { id: 'r7', collectionId: 'roses', name: 'Dairy Milk', image: treatUrl('r7') },
  { id: 'r8', collectionId: 'roses', name: 'Chewy Caramel', image: treatUrl('r8') },

  // Heroes (9)
  { id: 'h0', collectionId: 'heroes', name: 'Dinky Decker', image: treatUrl('h0') },
  { id: 'h1', collectionId: 'heroes', name: 'Twirl', image: treatUrl('h1') },
  { id: 'h2', collectionId: 'heroes', name: 'Fudge', image: treatUrl('h2') },
  { id: 'h3', collectionId: 'heroes', name: 'Dairy Milk Caramel', image: treatUrl('h3') },
  { id: 'h4', collectionId: 'heroes', name: 'Dairy Milk', image: treatUrl('h4') },
  { id: 'h5', collectionId: 'heroes', name: 'Eclairs', image: treatUrl('h5') },
  { id: 'h6', collectionId: 'heroes', name: 'Wispa', image: treatUrl('h6') },
  { id: 'h7', collectionId: 'heroes', name: 'Crunchie Bits', image: treatUrl('h7') },
  { id: 'h8', collectionId: 'heroes', name: 'Creme Egg Twisted', image: treatUrl('h8') },

  // Celebrations (8)
  { id: 'c0', collectionId: 'celebrations', name: 'Twix', image: treatUrl('c0') },
  { id: 'c1', collectionId: 'celebrations', name: 'Galaxy Caramel', image: treatUrl('c1') },
  { id: 'c2', collectionId: 'celebrations', name: 'Maltesers', image: treatUrl('c2') },
  { id: 'c3', collectionId: 'celebrations', name: 'Milky Way', image: treatUrl('c3') },
  { id: 'c4', collectionId: 'celebrations', name: 'Galaxy', image: treatUrl('c4') },
  { id: 'c5', collectionId: 'celebrations', name: 'Bounty', image: treatUrl('c5') },
  { id: 'c6', collectionId: 'celebrations', name: 'Mars', image: treatUrl('c6') },
  { id: 'c7', collectionId: 'celebrations', name: 'Snickers', image: treatUrl('c7') },
];

export const CHOCOLATE_BY_ID: Record<string, Chocolate> = Object.fromEntries(
  CHOCOLATES.map((ch) => [ch.id, ch])
);

export const VALID_CHOCOLATE_IDS = new Set(CHOCOLATES.map((ch) => ch.id));

export function getChocolatesByCollection(id: CollectionId): Chocolate[] {
  return CHOCOLATES.filter((c) => c.collectionId === id);
}
