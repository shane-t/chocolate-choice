import {
  COLLECTIONS,
  Collection,
  RATING_META,
  Rating,
  getChocolatesByCollection,
} from '../data/chocolates';

export interface BoxStat {
  collection: Collection;
  totalChocolates: number;
  ratedCount: number;
  loveCount: number;
  mehCount: number;
  hateCount: number;
  netScore: number;
  loveRatio: number; // 0..1 among rated (0 if none rated)
  rank: number;
}

export interface SummaryStats {
  totalRated: number;
  loveCount: number;
  mehCount: number;
  hateCount: number;
  notesCount: number;
  boxes: BoxStat[];
  favouriteBox: BoxStat | null;
  leastFavouriteBox: BoxStat | null;
}

export function computeSummaryStats(
  ratings: Record<string, Rating>,
  notes: Record<string, string>
): SummaryStats {
  let loveCount = 0;
  let mehCount = 0;
  let hateCount = 0;

  for (const r of Object.values(ratings)) {
    if (r === 'love') loveCount++;
    else if (r === 'meh') mehCount++;
    else if (r === 'hate') hateCount++;
  }

  let notesCount = 0;
  for (const [id, note] of Object.entries(notes)) {
    if (note.trim() && ratings[id]) notesCount++;
  }

  const boxes: BoxStat[] = COLLECTIONS.map((collection) => {
    const items = getChocolatesByCollection(collection.id);
    let love = 0;
    let meh = 0;
    let hate = 0;
    for (const item of items) {
      const r = ratings[item.id];
      if (r === 'love') love++;
      else if (r === 'meh') meh++;
      else if (r === 'hate') hate++;
    }
    const ratedCount = love + meh + hate;
    const netScore =
      love * RATING_META.love.score +
      meh * RATING_META.meh.score +
      hate * RATING_META.hate.score;
    const loveRatio = ratedCount > 0 ? love / ratedCount : 0;

    return {
      collection,
      totalChocolates: items.length,
      ratedCount,
      loveCount: love,
      mehCount: meh,
      hateCount: hate,
      netScore,
      loveRatio,
      rank: 0,
    };
  });

  // Sort best -> worst: netScore desc, loveCount desc, loveRatio desc, hateCount asc
  boxes.sort((a, b) => {
    if (a.ratedCount === 0 && b.ratedCount > 0) return 1;
    if (b.ratedCount === 0 && a.ratedCount > 0) return -1;
    if (b.netScore !== a.netScore) return b.netScore - a.netScore;
    if (b.loveCount !== a.loveCount) return b.loveCount - a.loveCount;
    if (b.loveRatio !== a.loveRatio) return b.loveRatio - a.loveRatio;
    return a.hateCount - b.hateCount;
  });

  boxes.forEach((b, i) => {
    b.rank = i + 1;
  });

  const ratedBoxes = boxes.filter((b) => b.ratedCount > 0);
  const favouriteBox = ratedBoxes.length > 0 ? ratedBoxes[0] : null;
  const leastFavouriteBox =
    ratedBoxes.length > 1 ? ratedBoxes[ratedBoxes.length - 1] : null;

  return {
    totalRated: loveCount + mehCount + hateCount,
    loveCount,
    mehCount,
    hateCount,
    notesCount,
    boxes,
    favouriteBox,
    leastFavouriteBox,
  };
}
