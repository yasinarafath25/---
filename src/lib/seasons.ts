/**
 * বাংলা ষড়ঋতু (six Bengali seasons) and occasions for ordering pitha.
 *
 * Season boundaries follow Bangladesh's revised Bangla calendar (Pohela
 * Boishakh = 14 April):
 *   গ্রীষ্ম  বৈশাখ–জ্যৈষ্ঠ   14 Apr – 14 Jun
 *   বর্ষা    আষাঢ়–শ্রাবণ    15 Jun – 15 Aug
 *   শরৎ     ভাদ্র–আশ্বিন    16 Aug – 16 Oct
 *   হেমন্ত   কার্তিক–অগ্রহায়ণ 17 Oct – 15 Dec
 *   শীত     পৌষ–মাঘ        16 Dec – 13 Feb
 *   বসন্ত    ফাল্গুন–চৈত্র    14 Feb – 13 Apr
 *
 * Pure module (no server imports) — used by the storefront, admin and repository.
 */

export const SEASON_KEYS = ["grishma", "borsha", "shorot", "hemonto", "sheet", "boshonto"] as const;
export type SeasonKey = (typeof SEASON_KEYS)[number];

export interface SeasonInfo {
  key: SeasonKey;
  name_bn: string;
  name_en: string;
  months_bn: string;
  range_bn: string;
  /** First day as [month (1-12), day] in the Gregorian calendar. */
  starts: [number, number];
  blurb_bn: string;
}

export const SEASONS: Record<SeasonKey, SeasonInfo> = {
  grishma: {
    key: "grishma",
    name_bn: "গ্রীষ্ম",
    name_en: "Summer",
    months_bn: "বৈশাখ – জ্যৈষ্ঠ",
    range_bn: "১৪ এপ্রিল – ১৪ জুন",
    starts: [4, 14],
    blurb_bn: "পহেলা বৈশাখের উৎসব, আম-কাঁঠালের মৌসুম আর হালকা ঠান্ডা পিঠার সময়।",
  },
  borsha: {
    key: "borsha",
    name_bn: "বর্ষা",
    name_en: "Monsoon",
    months_bn: "আষাঢ় – শ্রাবণ",
    range_bn: "১৫ জুন – ১৫ আগস্ট",
    starts: [6, 15],
    blurb_bn: "বৃষ্টিভেজা বিকেলে চায়ের সাথে গরম তেলের পিঠা ও ভাজা পিঠা।",
  },
  shorot: {
    key: "shorot",
    name_bn: "শরৎ",
    name_en: "Autumn",
    months_bn: "ভাদ্র – আশ্বিন",
    range_bn: "১৬ আগস্ট – ১৬ অক্টোবর",
    starts: [8, 16],
    blurb_bn: "ভাদ্রের পাকা তালের পিঠা আর কাশফুলের দিনের ঘরোয়া আয়োজন।",
  },
  hemonto: {
    key: "hemonto",
    name_bn: "হেমন্ত",
    name_en: "Late Autumn",
    months_bn: "কার্তিক – অগ্রহায়ণ",
    range_bn: "১৭ অক্টোবর – ১৫ ডিসেম্বর",
    starts: [10, 17],
    blurb_bn: "নতুন ধানের নবান্ন উৎসব — নতুন চালের গুঁড়া আর প্রথম খেজুর রসের পিঠা।",
  },
  sheet: {
    key: "sheet",
    name_bn: "শীত",
    name_en: "Winter",
    months_bn: "পৌষ – মাঘ",
    range_bn: "১৬ ডিসেম্বর – ১৩ ফেব্রুয়ারি",
    starts: [12, 16],
    blurb_bn: "কুয়াশাভেজা সকালে খেজুর গুড়ের ভাপা, দুধ চিতই, পাটিসাপটা — পিঠার আসল মৌসুম।",
  },
  boshonto: {
    key: "boshonto",
    name_bn: "বসন্ত",
    name_en: "Spring",
    months_bn: "ফাল্গুন – চৈত্র",
    range_bn: "১৪ ফেব্রুয়ারি – ১৩ এপ্রিল",
    starts: [2, 14],
    blurb_bn: "ফাল্গুনের উৎসব আর চৈত্র সংক্রান্তির ঐতিহ্যবাহী পিঠা।",
  },
};

export function isSeasonKey(v: unknown): v is SeasonKey {
  return typeof v === "string" && (SEASON_KEYS as readonly string[]).includes(v);
}

/**
 * Current Bengali season for a date, evaluated in Bangladesh time (UTC+6).
 * `override` (set by the admin in Settings) wins when present.
 */
export function getCurrentSeason(date = new Date(), override?: string | null): SeasonKey {
  if (isSeasonKey(override)) return override;
  const bd = new Date(date.getTime() + 6 * 60 * 60 * 1000);
  const md = (bd.getUTCMonth() + 1) * 100 + bd.getUTCDate();
  // Walk the start dates in calendar order; 1 Jan – 13 Feb stays in শীত.
  const starts = SEASON_KEYS.map((key) => {
    const [m, d] = SEASONS[key].starts;
    return { key, start: m * 100 + d };
  }).sort((a, b) => a.start - b.start);
  let current: SeasonKey = "sheet";
  for (const { key, start } of starts) {
    if (md >= start) current = key;
  }
  return current;
}

/** All six seasons starting from the current one: current → next → … (6 steps). */
export function seasonOrder(current: SeasonKey): SeasonKey[] {
  const i = SEASON_KEYS.indexOf(current);
  return [...SEASON_KEYS.slice(i), ...SEASON_KEYS.slice(0, i)];
}

/**
 * Rank used to sort products: 0 = current season, 1 = next season … 5;
 * products without a season (year-round) come after all six (6).
 */
export function seasonRank(productSeasons: readonly string[] | undefined, order: SeasonKey[]): number {
  if (!productSeasons || productSeasons.length === 0) return order.length;
  let best = order.length;
  for (const s of productSeasons) {
    const idx = order.indexOf(s as SeasonKey);
    if (idx >= 0 && idx < best) best = idx;
  }
  return best;
}

// ─── Occasions (উৎসব ও অনুষ্ঠান) — shown in this fixed serial order ─────────
export const OCCASION_KEYS = [
  "eid",
  "wedding",
  "boishakh",
  "nabanna",
  "poush_sankranti",
  "birthday",
  "family_event",
] as const;
export type OccasionKey = (typeof OCCASION_KEYS)[number];

export interface OccasionInfo {
  key: OccasionKey;
  name_bn: string;
  blurb_bn: string;
}

export const OCCASIONS: Record<OccasionKey, OccasionInfo> = {
  eid: {
    key: "eid",
    name_bn: "ঈদের পিঠা",
    blurb_bn: "ঈদুল ফিতর ও ঈদুল আজহার দাওয়াত, আত্মীয়ের বাড়িতে উপহারের ডালা।",
  },
  wedding: {
    key: "wedding",
    name_bn: "বিয়ে ও গায়ে হলুদের পিঠা",
    blurb_bn: "গায়ে হলুদের তত্ত্ব, বিয়ের ডালা — নকশি ও বেনি পিঠার সাজানো আয়োজন।",
  },
  boishakh: {
    key: "boishakh",
    name_bn: "পহেলা বৈশাখের পিঠা",
    blurb_bn: "নববর্ষের সকালে বাঙালির ঐতিহ্যবাহী পিঠা ও মিষ্টান্ন।",
  },
  nabanna: {
    key: "nabanna",
    name_bn: "নবান্ন উৎসবের পিঠা",
    blurb_bn: "অগ্রহায়ণে নতুন ধানের চালে তৈরি নবান্নের পিঠা।",
  },
  poush_sankranti: {
    key: "poush_sankranti",
    name_bn: "পৌষ সংক্রান্তি ও পিঠা উৎসব",
    blurb_bn: "পৌষ পার্বণে খেজুর গুড়ের পিঠা-পুলির ভরপুর আয়োজন।",
  },
  birthday: {
    key: "birthday",
    name_bn: "জন্মদিন ও উদযাপন",
    blurb_bn: "জন্মদিন, বিবাহবার্ষিকী আর ছোট উদযাপনের জন্য ঘরে তৈরি কেক।",
  },
  family_event: {
    key: "family_event",
    name_bn: "পারিবারিক দাওয়াত ও অনুষ্ঠান",
    blurb_bn: "মেহমানদারি, আকিকা, মিলাদ ও পারিবারিক যেকোনো আয়োজনের পিঠা।",
  },
};

export function isOccasionKey(v: unknown): v is OccasionKey {
  return typeof v === "string" && (OCCASION_KEYS as readonly string[]).includes(v);
}
