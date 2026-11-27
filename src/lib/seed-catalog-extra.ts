/**
 * Extended starter catalog: traditional Bangladeshi pitha for all six seasons
 * (ষড়ঋতু) and occasions, so every season shelf has 20+ choices.
 *
 * Prices, stock and photos are starter values — the photos reuse the bundled
 * sample images and are flagged `is_placeholder`; review everything in Admin.
 *
 * `strict: true` = made only with that season's fruit (আম, কাঁঠাল, তাল…):
 * orderable only while one of its seasons is running.
 */
export interface ExtraPitha {
  key: string;
  name_bn: string;
  name_en: string;
  category: string;
  price: number;
  unit: string;
  image: string;
  seasons: string[];
  occasions?: string[];
  short_bn: string;
  ingredients: string[];
  allergens?: string[];
  shelf?: string;
  strict?: boolean;
  tags?: string[];
}

const IMG = {
  bhapa: "/images/products/bhapa-pitha.jpg",
  chitoi: "/images/products/dudh-chitoi.jpg",
  patishapta: "/images/products/patishapta-pitha.jpg",
  puli: "/images/products/puli-pitha.jpg",
  nakshi: "/images/products/nakshi-pitha.jpg",
  teler: "/images/products/teler-pakan-pitha.jpg",
  box: "/images/products/gift-box.jpg",
  cake: "/images/products/homemade-cake.jpg",
  teacake: "/images/products/tea-cake.jpg",
};

const W = "cat-winter-pitha";
const T = "cat-traditional-pitha";
const Y = "cat-year-round-pitha";
const F = "cat-festival-specials";
const C = "cat-homemade-cakes";
const P = "cat-special-packages";
const E = "cat-eid-special";

const RICE = "আতপ চালের গুঁড়া";
const GUR = "খেজুরের গুড়";
const COCO = "কোরানো নারিকেল";
const MILK = "গরুর খাঁটি দুধ";
const OIL = "সয়াবিন তেল";

export const EXTRA_PITHAS: ExtraPitha[] = [
  // ─── হেমন্ত ও শীত — খেজুর রস, নতুন চাল ─────────────────────────────────
  { key: "chitoi-shutki", name_bn: "চিতই পিঠা (শুঁটকি ভর্তা ও সরিষা ভর্তা সহ)", name_en: "Chitoi Pitha with Bhorta", category: W, price: 260, unit: "৮ পিস + ২ পদ ভর্তা", image: IMG.chitoi, seasons: ["hemonto", "sheet", "boshonto"], occasions: ["family_event"], short_bn: "মাটির খোলায় সেঁকা গরম চিতই, সাথে ঝাল শুঁটকি ও সরিষা ভর্তা।", ingredients: [RICE, "লবণ", "শুঁটকি", "সরিষা", "কাঁচা মরিচ"], allergens: ["মাছ (Fish)", "সরিষা (Mustard)"] },
  { key: "rosh-pitha", name_bn: "খেজুর রসে ভেজানো রস পিঠা", name_en: "Date Juice Rosh Pitha", category: W, price: 340, unit: "৮ পিস বাটি", image: IMG.chitoi, seasons: ["hemonto", "sheet"], occasions: ["poush_sankranti"], short_bn: "সারা রাত খেজুর রস ও দুধে ভিজিয়ে রাখা নরম চিতই।", ingredients: [RICE, "খেজুরের রস", MILK, "এলাচ"], allergens: ["দুধ (Milk)"] },
  { key: "dim-chitoi", name_bn: "ডিম চিতই পিঠা", name_en: "Egg Chitoi Pitha", category: W, price: 240, unit: "৬ পিস", image: IMG.chitoi, seasons: ["hemonto", "sheet", "borsha"], short_bn: "চিতইয়ের ওপর ডিম ভেঙে সেঁকা — সকালের নাস্তায় দারুণ।", ingredients: [RICE, "ডিম", "পেঁয়াজ", "কাঁচা মরিচ"], allergens: ["ডিম (Egg)"] },
  { key: "dudh-puli", name_bn: "দুধ পুলি পিঠা", name_en: "Dudh Puli Pitha", category: W, price: 380, unit: "১০ পিস বাটি", image: IMG.puli, seasons: ["hemonto", "sheet"], occasions: ["poush_sankranti", "family_event"], short_bn: "নারিকেল-গুড়ের পুর ভরা পুলি, ঘন খেজুর গুড়ের দুধে জ্বাল দেওয়া।", ingredients: [RICE, COCO, GUR, MILK], allergens: ["দুধ (Milk)", "নারিকেল (Coconut)"] },
  { key: "kheer-puli", name_bn: "ক্ষীর পুলি পিঠা", name_en: "Kheer Puli Pitha", category: W, price: 420, unit: "১০ পিস", image: IMG.puli, seasons: ["hemonto", "sheet", "shorot"], occasions: ["wedding", "family_event"], short_bn: "ঘন ক্ষীরের পুর দিয়ে হাতে গড়া নরম পুলি।", ingredients: [RICE, "ক্ষীর", "চিনি", "এলাচ"], allergens: ["দুধ (Milk)"] },
  { key: "chandrapuli", name_bn: "চন্দ্রপুলি পিঠা", name_en: "Chandrapuli", category: T, price: 450, unit: "১২ পিস", image: IMG.puli, seasons: ["hemonto", "sheet", "shorot"], occasions: ["wedding", "boishakh"], short_bn: "অর্ধচন্দ্র ছাঁচে গড়া নারিকেল-ক্ষীরের মিষ্টি পুলি।", ingredients: [COCO, "ক্ষীর", "চিনি", "এলাচ"], allergens: ["দুধ (Milk)", "নারিকেল (Coconut)"] },
  { key: "gokul", name_bn: "গোকুল পিঠা", name_en: "Gokul Pitha", category: W, price: 360, unit: "১০ পিস", image: IMG.teler, seasons: ["hemonto", "sheet"], occasions: ["poush_sankranti"], short_bn: "ক্ষীর-নারিকেলের পুর ভাজা পিঠা, গুড়ের সিরায় ডোবানো।", ingredients: ["ময়দা", "ক্ষীর", COCO, GUR, OIL], allergens: ["গ্লুটেন (Gluten)", "দুধ (Milk)"] },
  { key: "malpua", name_bn: "মালপোয়া পিঠা", name_en: "Malpua", category: T, price: 300, unit: "১০ পিস", image: IMG.teler, seasons: ["hemonto", "sheet", "shorot", "borsha"], occasions: ["eid", "family_event"], short_bn: "দুধ-ময়দার নরম মালপোয়া, চিনির সিরায় ভেজানো।", ingredients: ["ময়দা", MILK, "চিনি", "মৌরি", OIL], allergens: ["গ্লুটেন (Gluten)", "দুধ (Milk)"] },
  { key: "mug-pakon", name_bn: "মুগ পাকন পিঠা (মুগ সামলী)", name_en: "Mug Pakon Pitha", category: W, price: 420, unit: "১২ পিস", image: IMG.teler, seasons: ["hemonto", "sheet"], occasions: ["wedding", "poush_sankranti"], short_bn: "ভাজা মুগ ডাল ও চালের গুঁড়ার নকশা কাটা পাকন, গুড়ের সিরায়।", ingredients: ["মুগ ডাল", RICE, GUR, OIL] },
  { key: "jamai", name_bn: "জামাই পিঠা", name_en: "Jamai Pitha", category: T, price: 480, unit: "৮ পিস", image: IMG.nakshi, seasons: ["sheet", "hemonto"], occasions: ["wedding", "family_event"], short_bn: "নতুন জামাই আপ্যায়নের ঐতিহ্যবাহী ভাজা পিঠা, ক্ষীরের পুর।", ingredients: [RICE, "ক্ষীর", "চিনি", OIL], allergens: ["দুধ (Milk)"] },
  { key: "chui", name_bn: "চুই পিঠা (দুধ চুই)", name_en: "Chui Pitha", category: W, price: 360, unit: "১ বাটি (৬০০ গ্রাম)", image: IMG.chitoi, seasons: ["sheet", "hemonto"], short_bn: "হাতে কাটা চালের চুই, খেজুর গুড়ের ঘন দুধে রান্না।", ingredients: [RICE, MILK, GUR], allergens: ["দুধ (Milk)"] },
  { key: "hate-semai", name_bn: "হাতে কাটা সেমাই পিঠা", name_en: "Hand-rolled Semai Pitha", category: W, price: 380, unit: "১ বাটি (৬০০ গ্রাম)", image: IMG.chitoi, seasons: ["sheet", "hemonto", "boshonto"], occasions: ["eid"], short_bn: "চালের গুঁড়া হাতে পাকিয়ে বানানো সরু সেমাই, দুধ-গুড়ে রান্না।", ingredients: [RICE, MILK, GUR, "এলাচ"], allergens: ["দুধ (Milk)"] },
  { key: "chita", name_bn: "ছিটা পিঠা (হাঁসের মাংসের সাথে)", name_en: "Chita Pitha", category: T, price: 280, unit: "১০ পিস", image: IMG.chitoi, seasons: ["sheet", "hemonto", "boshonto"], occasions: ["family_event"], short_bn: "চালের গোলা ছিটিয়ে তৈরি জালির মতো পাতলা পিঠা।", ingredients: [RICE, "লবণ"] },
  { key: "pata", name_bn: "কলাপাতায় পাতা পিঠা", name_en: "Banana Leaf Pata Pitha", category: T, price: 320, unit: "৮ পিস", image: IMG.bhapa, seasons: ["sheet", "hemonto", "borsha"], short_bn: "কলাপাতায় মুড়ে ভাপে সেদ্ধ নারিকেল-গুড়ের পিঠা।", ingredients: [RICE, COCO, GUR, "কলাপাতা"], allergens: ["নারিকেল (Coconut)"] },
  { key: "kuli", name_bn: "কুলি পিঠা", name_en: "Kuli Pitha", category: W, price: 340, unit: "১২ পিস", image: IMG.puli, seasons: ["sheet", "hemonto"], short_bn: "ছোট ছোট পুর ভরা কুলি, গুড়-দুধে ফুটিয়ে পরিবেশন।", ingredients: [RICE, COCO, GUR, MILK], allergens: ["দুধ (Milk)"] },
  { key: "dhupi", name_bn: "ধুপি পিঠা", name_en: "Dhupi Pitha", category: W, price: 300, unit: "৮ পিস", image: IMG.bhapa, seasons: ["sheet"], short_bn: "মাটির হাঁড়ির ভাপে তৈরি ঐতিহ্যবাহী গ্রামীণ পিঠা।", ingredients: [RICE, GUR, COCO] },
  { key: "bhaja-puli", name_bn: "নারিকেলের ভাজা পুলি", name_en: "Fried Coconut Puli", category: Y, price: 300, unit: "১২ পিস", image: IMG.puli, seasons: ["sheet", "hemonto", "borsha", "shorot"], occasions: ["eid", "family_event"], short_bn: "নারিকেল-গুড়ের পুর ভরা মচমচে ভাজা পুলি।", ingredients: ["ময়দা", COCO, GUR, OIL], allergens: ["গ্লুটেন (Gluten)", "নারিকেল (Coconut)"] },
  { key: "jhal-puli", name_bn: "ঝাল পুলি (মাংস/সবজির পুর)", name_en: "Savoury Jhal Puli", category: Y, price: 380, unit: "১০ পিস", image: IMG.puli, seasons: ["borsha", "sheet", "shorot", "grishma"], occasions: ["eid", "family_event"], short_bn: "মসলাদার মাংস বা সবজির পুর ভরা ঝাল পুলি — বিকেলের নাস্তায়।", ingredients: ["ময়দা", "মুরগির মাংস / সবজি", "পেঁয়াজ", "মসলা", OIL], allergens: ["গ্লুটেন (Gluten)"] },
  { key: "chapri", name_bn: "চাপড়ি পিঠা", name_en: "Chapri Pitha", category: T, price: 260, unit: "১০ পিস", image: IMG.chitoi, seasons: ["sheet", "boshonto"], short_bn: "পাতলা করে সেঁকা চালের চাপড়ি, গুড় বা ভর্তার সাথে।", ingredients: [RICE, "লবণ"] },
  { key: "gur-payesh", name_bn: "নলেন গুড়ের পায়েস", name_en: "Nolen Gur Payesh", category: W, price: 450, unit: "১ কেজি বাটি", image: IMG.chitoi, seasons: ["sheet", "hemonto"], occasions: ["nabanna", "family_event"], short_bn: "নতুন চাল আর নলেন গুড়ে ধীরে জ্বাল দেওয়া ঘন পায়েস।", ingredients: ["কালিজিরা চাল", MILK, "নলেন গুড়", "এলাচ"], allergens: ["দুধ (Milk)"] },
  { key: "labanga-latika", name_bn: "লবঙ্গ লতিকা", name_en: "Labanga Latika", category: T, price: 380, unit: "১০ পিস", image: IMG.teler, seasons: ["sheet", "hemonto", "borsha"], occasions: ["wedding", "eid"], short_bn: "লবঙ্গ গাঁথা ক্ষীর-নারিকেলের পুর ভরা ভাজা মিষ্টি।", ingredients: ["ময়দা", "ক্ষীর", COCO, "লবঙ্গ", "চিনি"], allergens: ["গ্লুটেন (Gluten)", "দুধ (Milk)"] },
  { key: "gajor", name_bn: "গাজরের পিঠা", name_en: "Carrot Pitha", category: W, price: 320, unit: "১০ পিস", image: IMG.puli, seasons: ["sheet", "hemonto"], short_bn: "শীতের মিষ্টি গাজর আর নারিকেলের পুর দিয়ে তৈরি পিঠা।", ingredients: ["গাজর", RICE, COCO, "চিনি"] },
  { key: "khoi-moa", name_bn: "খইয়ের মোয়া", name_en: "Khoi Moa", category: Y, price: 220, unit: "১২ পিস", image: IMG.nakshi, seasons: ["hemonto", "sheet", "boshonto"], occasions: ["nabanna", "poush_sankranti"], short_bn: "ধানের খই আর খেজুর গুড়ে হাতে বানানো মোয়া।", ingredients: ["খই", GUR] },

  // ─── বসন্ত — ফুল পিঠা, চৈত্র সংক্রান্তি ───────────────────────────────────
  { key: "ful", name_bn: "ফুল পিঠা", name_en: "Phool Pitha", category: T, price: 400, unit: "১২ পিস", image: IMG.nakshi, seasons: ["boshonto", "sheet"], occasions: ["wedding", "birthday"], short_bn: "ফুলের মতো পাপড়ি কাটা মচমচে ভাজা পিঠা, চিনির সিরায়।", ingredients: [RICE, "চিনি", OIL] },
  { key: "golap", name_bn: "গোলাপ পিঠা", name_en: "Golap Pitha", category: T, price: 420, unit: "১২ পিস", image: IMG.nakshi, seasons: ["boshonto", "sheet"], occasions: ["wedding", "birthday"], short_bn: "গোলাপের মতো ভাঁজ করা সুন্দর ভাজা পিঠা — অনুষ্ঠানের ডালায় মানানসই।", ingredients: ["ময়দা", "চিনি", "ঘি", OIL], allergens: ["গ্লুটেন (Gluten)", "দুধ (Milk)"] },
  { key: "jhinuk", name_bn: "ঝিনুক পিঠা", name_en: "Jhinuk Pitha", category: T, price: 380, unit: "১৫ পিস", image: IMG.nakshi, seasons: ["boshonto", "sheet", "borsha"], occasions: ["wedding"], short_bn: "ঝিনুকের নকশায় গড়া ছোট ভাজা পিঠা, গুড়ের সিরায় মাখা।", ingredients: [RICE, GUR, OIL] },
  { key: "fuljhuri", name_bn: "ফুলঝুরি পিঠা", name_en: "Phuljhuri Pitha", category: T, price: 360, unit: "১৫ পিস", image: IMG.teler, seasons: ["boshonto", "sheet"], occasions: ["birthday"], short_bn: "ছাঁচে ফেলে ঝুরির মতো ভাজা হালকা মিষ্টি পিঠা।", ingredients: [RICE, "চিনি", OIL] },
  { key: "chaitra-dala", name_bn: "চৈত্র সংক্রান্তির পাঁচমিশালি পিঠা ডালা", name_en: "Chaitra Sankranti Pitha Dala", category: F, price: 1450, unit: "২৫ পিস ডালা", image: IMG.box, seasons: ["boshonto"], occasions: ["boishakh", "family_event"], short_bn: "বছরশেষের চৈত্র সংক্রান্তিতে পাঁচ রকম পিঠার সাজানো ডালা।", ingredients: [RICE, GUR, COCO, "ক্ষীর"], allergens: ["দুধ (Milk)"] },
  { key: "mishti-jhuri", name_bn: "মিষ্টি ঝুরি পিঠা", name_en: "Sweet Jhuri Pitha", category: Y, price: 280, unit: "৪০০ গ্রাম", image: IMG.teler, seasons: ["boshonto", "grishma", "borsha"], short_bn: "চালের ঝুরি ভেজে গুড়ে মাখানো — অনেক দিন রাখা যায়।", ingredients: [RICE, GUR, OIL], shelf: "বায়ুরোধী বক্সে ১৫ দিন" },
  { key: "khasta", name_bn: "খাস্তা পিঠা", name_en: "Khasta Pitha", category: Y, price: 260, unit: "৪০০ গ্রাম", image: IMG.teler, seasons: ["boshonto", "grishma", "borsha", "shorot"], short_bn: "ঘিয়ে ময়ান দেওয়া মচমচে খাস্তা পিঠা, চায়ের সাথে।", ingredients: ["ময়দা", "ঘি", "চিনি", OIL], allergens: ["গ্লুটেন (Gluten)", "দুধ (Milk)"], shelf: "বায়ুরোধী বক্সে ১৫ দিন" },
  { key: "atar-malpua", name_bn: "আটার গুড় মালপোয়া", name_en: "Atta Gur Malpua", category: Y, price: 260, unit: "১০ পিস", image: IMG.teler, seasons: ["boshonto", "grishma"], short_bn: "লাল আটা আর খেজুর গুড়ের নরম মালপোয়া।", ingredients: ["লাল আটা", GUR, "মৌরি", OIL], allergens: ["গ্লুটেন (Gluten)"] },
  { key: "til-naru", name_bn: "তিলের নাড়ু", name_en: "Til Naru", category: Y, price: 280, unit: "২০ পিস", image: IMG.nakshi, seasons: ["sheet", "hemonto", "boshonto"], occasions: ["poush_sankranti"], short_bn: "ভাজা তিল আর গুড়ে হাতে পাকানো নাড়ু।", ingredients: ["তিল", GUR], allergens: ["তিল (Sesame)"], shelf: "বায়ুরোধী বক্সে ২০ দিন" },
  { key: "muri-moa", name_bn: "মুড়ির মোয়া", name_en: "Muri Moa", category: Y, price: 200, unit: "১২ পিস", image: IMG.nakshi, seasons: ["sheet", "hemonto", "boshonto", "grishma"], short_bn: "মুড়ি আর খেজুর গুড়ের গোল মোয়া।", ingredients: ["মুড়ি", GUR], shelf: "বায়ুরোধী বক্সে ১০ দিন" },
  { key: "chira-moa", name_bn: "চিড়ার মোয়া", name_en: "Chira Moa", category: Y, price: 220, unit: "১২ পিস", image: IMG.nakshi, seasons: ["hemonto", "sheet", "boshonto", "grishma"], occasions: ["nabanna"], short_bn: "নতুন ধানের চিড়া আর গুড়ের মোয়া।", ingredients: ["চিড়া", GUR], shelf: "বায়ুরোধী বক্সে ১০ দিন" },

  // ─── গ্রীষ্ম — আম, কাঁঠাল, পহেলা বৈশাখ ──────────────────────────────────
  { key: "aam-patishapta", name_bn: "আমের পাটিসাপটা", name_en: "Mango Patishapta", category: Y, price: 420, unit: "৮ পিস", image: IMG.patishapta, seasons: ["grishma"], occasions: ["boishakh"], short_bn: "পাকা আমের ক্ষীর পুর দিয়ে মোড়ানো পাটিসাপটা।", ingredients: ["পাকা আম", "ক্ষীর", RICE, "ময়দা"], allergens: ["দুধ (Milk)", "গ্লুটেন (Gluten)"], strict: true },
  { key: "aam-dudh", name_bn: "আম দুধ পিঠা", name_en: "Mango Milk Pitha", category: Y, price: 400, unit: "১ বাটি (৬০০ গ্রাম)", image: IMG.chitoi, seasons: ["grishma"], occasions: ["family_event"], short_bn: "পাকা আমের রস আর ঘন দুধে ভেজানো ঠান্ডা চিতই।", ingredients: ["পাকা আম", MILK, RICE, "চিনি"], allergens: ["দুধ (Milk)"], strict: true },
  { key: "aam-malpua", name_bn: "আমের মালপোয়া", name_en: "Mango Malpua", category: Y, price: 340, unit: "১০ পিস", image: IMG.teler, seasons: ["grishma", "borsha"], short_bn: "পাকা আমের রস মেশানো নরম মালপোয়া।", ingredients: ["পাকা আম", "ময়দা", MILK, OIL], allergens: ["গ্লুটেন (Gluten)", "দুধ (Milk)"], strict: true },
  { key: "kathal-bhapa", name_bn: "কাঁঠাল পাতায় কাঁঠালের ভাপা পিঠা", name_en: "Jackfruit Bhapa Pitha", category: Y, price: 360, unit: "৮ পিস", image: IMG.bhapa, seasons: ["grishma", "borsha"], short_bn: "পাকা কাঁঠালের রস ও চালের গুঁড়ায় কাঁঠাল পাতায় ভাপা।", ingredients: ["পাকা কাঁঠাল", RICE, COCO, "কাঁঠাল পাতা"], strict: true },
  { key: "kathal-bora", name_bn: "কাঁঠালের বড়া", name_en: "Jackfruit Bora", category: Y, price: 300, unit: "১৫ পিস", image: IMG.teler, seasons: ["grishma", "borsha"], short_bn: "পাকা কাঁঠালের রসে ভাজা মিষ্টি গোল বড়া।", ingredients: ["পাকা কাঁঠাল", RICE, "চিনি", OIL], strict: true },
  { key: "bibikhana", name_bn: "বিবিখানা পিঠা", name_en: "Bibikhana Pitha", category: T, price: 520, unit: "১ পাউন্ড কেক-আকৃতি", image: IMG.teacake, seasons: ["grishma", "boshonto", "sheet"], occasions: ["eid", "birthday", "family_event"], short_bn: "চালের গুঁড়া, ডিম, নারিকেল আর গুড়ে ওভেনে বেক করা ঐতিহ্যবাহী পিঠা।", ingredients: [RICE, "ডিম", COCO, GUR, "ঘি"], allergens: ["ডিম (Egg)", "দুধ (Milk)"] },
  { key: "chach", name_bn: "ছাঁচ পিঠা", name_en: "Chach Pitha", category: T, price: 340, unit: "১৫ পিস", image: IMG.nakshi, seasons: ["grishma", "boshonto"], occasions: ["boishakh", "wedding"], short_bn: "কাঠের ছাঁচে নকশা তোলা নারিকেল-গুড়ের মিষ্টি।", ingredients: [COCO, GUR, RICE] },
  { key: "narikel-naru", name_bn: "নারিকেল নাড়ু", name_en: "Narikel Naru", category: Y, price: 300, unit: "২০ পিস", image: IMG.nakshi, seasons: ["grishma", "shorot", "boshonto", "hemonto"], occasions: ["boishakh", "family_event"], short_bn: "কোরানো নারিকেল আর গুড়ে পাক দেওয়া নাড়ু।", ingredients: [COCO, GUR], allergens: ["নারিকেল (Coconut)"], shelf: "বায়ুরোধী বক্সে ৭ দিন" },
  { key: "suji", name_bn: "সুজির নকশি পিঠা", name_en: "Semolina Pitha", category: Y, price: 300, unit: "১২ পিস", image: IMG.nakshi, seasons: ["grishma", "borsha", "shorot", "boshonto"], occasions: ["eid"], short_bn: "সুজি-দুধের পুর দিয়ে নকশা করা ভাজা পিঠা।", ingredients: ["সুজি", MILK, "ময়দা", "চিনি", OIL], allergens: ["গ্লুটেন (Gluten)", "দুধ (Milk)"] },
  { key: "suji-borfi", name_bn: "সুজির বরফি", name_en: "Suji Borfi", category: Y, price: 280, unit: "১৬ পিস", image: IMG.nakshi, seasons: ["grishma", "boshonto"], occasions: ["eid"], short_bn: "ঘিয়ে ভাজা সুজি আর দুধের নরম বরফি।", ingredients: ["সুজি", MILK, "ঘি", "চিনি"], allergens: ["গ্লুটেন (Gluten)", "দুধ (Milk)"] },
  { key: "boishakhi-dala", name_bn: "পহেলা বৈশাখের পিঠা ও মিষ্টান্ন ডালা", name_en: "Pohela Boishakh Pitha Dala", category: F, price: 1650, unit: "৩০ পিস ডালা", image: IMG.box, seasons: ["grishma"], occasions: ["boishakh", "family_event"], short_bn: "নববর্ষের সকালের জন্য নকশি, চন্দ্রপুলি, নাড়ু ও মালপোয়ার ডালা।", ingredients: [RICE, COCO, GUR, "ক্ষীর"], allergens: ["দুধ (Milk)"] },
  { key: "shorbot-pitha-box", name_bn: "গ্রীষ্মের ঠান্ডা দুধ পিঠা বক্স", name_en: "Summer Chilled Milk Pitha Box", category: P, price: 980, unit: "৪ বাটি", image: IMG.box, seasons: ["grishma"], occasions: ["family_event"], short_bn: "আম দুধ, দুধ পুলি, রস পিঠা আর পায়েস — ঠান্ডা করে পরিবেশন।", ingredients: [MILK, RICE, "আম", "চিনি"], allergens: ["দুধ (Milk)"] },

  // ─── বর্ষা — চায়ের সাথে ভাজা পিঠা ──────────────────────────────────────
  { key: "pakan-rosh", name_bn: "রসে ডোবানো পাকান পিঠা", name_en: "Syrup Pakan Pitha", category: Y, price: 340, unit: "১২ পিস", image: IMG.teler, seasons: ["borsha", "sheet", "hemonto"], short_bn: "নকশা কাটা পাকান পিঠা গুড়ের সিরায় ডোবানো।", ingredients: [RICE, "ময়দা", GUR, OIL], allergens: ["গ্লুটেন (Gluten)"] },
  { key: "atar-teler", name_bn: "আটার তেলের পিঠা", name_en: "Atta Teler Pitha", category: Y, price: 220, unit: "১২ পিস", image: IMG.teler, seasons: ["borsha", "grishma", "shorot"], short_bn: "বৃষ্টির বিকেলে গুড়ের আটার ফুলকো তেলের পিঠা।", ingredients: ["আটা", GUR, OIL], allergens: ["গ্লুটেন (Gluten)"] },
  { key: "daler-bora", name_bn: "ডালের বড়া পিঠা", name_en: "Dal Bora", category: Y, price: 220, unit: "১৫ পিস", image: IMG.teler, seasons: ["borsha", "shorot"], short_bn: "মসুর ডাল, পেঁয়াজ আর কাঁচা মরিচের মচমচে বড়া।", ingredients: ["মসুর ডাল", "পেঁয়াজ", "কাঁচা মরিচ", OIL] },
  { key: "mug-jhal", name_bn: "মুগ ডালের ঝাল পিঠা", name_en: "Spicy Mung Pitha", category: Y, price: 260, unit: "১০ পিস", image: IMG.teler, seasons: ["borsha", "shorot"], short_bn: "মুগ ডাল বাটা আর মসলায় ভাজা ঝাল পিঠা।", ingredients: ["মুগ ডাল", "আদা", "মরিচ", OIL] },
  { key: "nimki", name_bn: "নোনতা নিমকি পিঠা", name_en: "Nimki Pitha", category: Y, price: 240, unit: "৪০০ গ্রাম", image: IMG.teler, seasons: ["borsha", "shorot", "grishma", "boshonto"], occasions: ["eid", "family_event"], short_bn: "কালোজিরা দেওয়া মচমচে নোনতা নিমকি।", ingredients: ["ময়দা", "কালোজিরা", "লবণ", OIL], allergens: ["গ্লুটেন (Gluten)"], shelf: "বায়ুরোধী বক্সে ২০ দিন" },
  { key: "chaler-ruti", name_bn: "চালের আটার রুটি পিঠা", name_en: "Rice Flour Ruti", category: Y, price: 200, unit: "১০ পিস", image: IMG.chitoi, seasons: ["borsha", "sheet"], occasions: ["eid"], short_bn: "পাতলা নরম চালের রুটি — মাংস বা ভর্তার সাথে।", ingredients: [RICE, "লবণ"] },
  { key: "sabudana", name_bn: "সাবুদানার পিঠা", name_en: "Sabudana Pitha", category: Y, price: 280, unit: "১২ পিস", image: IMG.puli, seasons: ["borsha", "grishma"], short_bn: "সাবুদানা আর নারিকেলের হালকা মিষ্টি পিঠা।", ingredients: ["সাবুদানা", COCO, "চিনি"] },
  { key: "kola", name_bn: "পাকা কলার পিঠা", name_en: "Banana Pitha", category: Y, price: 240, unit: "১৫ পিস", image: IMG.teler, seasons: ["borsha", "shorot", "grishma"], short_bn: "পাকা কলা, চালের গুঁড়া আর গুড়ে ভাজা নরম পিঠা।", ingredients: ["পাকা কলা", RICE, GUR, OIL] },
  { key: "kumra", name_bn: "মিষ্টি কুমড়ার পিঠা", name_en: "Pumpkin Pitha", category: Y, price: 260, unit: "১২ পিস", image: IMG.teler, seasons: ["borsha", "shorot", "hemonto"], short_bn: "মিষ্টি কুমড়া আর নারিকেলে তৈরি নরম ভাজা পিঠা।", ingredients: ["মিষ্টি কুমড়া", RICE, COCO, GUR, OIL] },
  { key: "khichuri-pitha-box", name_bn: "বর্ষার বিকেলের ঝাল-মিষ্টি পিঠা বক্স", name_en: "Monsoon Tea-time Pitha Box", category: P, price: 850, unit: "৩০ পিস", image: IMG.box, seasons: ["borsha"], occasions: ["family_event"], short_bn: "তেলের পিঠা, ঝাল পুলি, ডালের বড়া আর নিমকি একসাথে।", ingredients: [RICE, "ডাল", "ময়দা", GUR, OIL], allergens: ["গ্লুটেন (Gluten)"] },

  // ─── শরৎ — ভাদ্রের তাল, পূজা ও উৎসব ─────────────────────────────────────
  { key: "taler-bora", name_bn: "তালের বড়া", name_en: "Taler Bora", category: T, price: 320, unit: "১৫ পিস", image: IMG.teler, seasons: ["shorot"], occasions: ["family_event"], short_bn: "ভাদ্রের পাকা তালের রসে ভাজা নরম তালের বড়া।", ingredients: ["পাকা তালের রস", RICE, COCO, GUR, OIL], strict: true },
  { key: "taler-patishapta", name_bn: "তালের পাটিসাপটা", name_en: "Palm Patishapta", category: T, price: 400, unit: "৮ পিস", image: IMG.patishapta, seasons: ["shorot"], short_bn: "তালের রস মেশানো পাটিসাপটা, নারিকেল-ক্ষীরের পুর।", ingredients: ["পাকা তালের রস", RICE, "ক্ষীর", COCO], allergens: ["দুধ (Milk)"], strict: true },
  { key: "taler-malpua", name_bn: "তালের মালপোয়া", name_en: "Palm Malpua", category: T, price: 340, unit: "১০ পিস", image: IMG.teler, seasons: ["shorot"], short_bn: "তালের রসে ফোলানো সুগন্ধি মালপোয়া।", ingredients: ["পাকা তালের রস", "ময়দা", MILK, OIL], allergens: ["গ্লুটেন (Gluten)", "দুধ (Milk)"], strict: true },
  { key: "taler-ruti", name_bn: "তালের রুটি পিঠা", name_en: "Palm Ruti Pitha", category: T, price: 300, unit: "৮ পিস", image: IMG.chitoi, seasons: ["shorot"], short_bn: "তালের রস আর চালের গুঁড়ার নরম রুটি পিঠা।", ingredients: ["পাকা তালের রস", RICE, "চিনি"], strict: true },
  { key: "taler-kheer", name_bn: "তালের ক্ষীর", name_en: "Palm Kheer", category: T, price: 420, unit: "১ বাটি (৮০০ গ্রাম)", image: IMG.chitoi, seasons: ["shorot"], occasions: ["family_event"], short_bn: "তালের রস আর ঘন দুধে রান্না সুগন্ধি ক্ষীর।", ingredients: ["পাকা তালের রস", MILK, "চাল", "চিনি"], allergens: ["দুধ (Milk)"], strict: true },
  { key: "taler-cake", name_bn: "তালের কেক", name_en: "Palm Cake", category: C, price: 650, unit: "১ পাউন্ড", image: IMG.teacake, seasons: ["shorot"], occasions: ["birthday"], short_bn: "পাকা তালের রসে বেক করা ঘরোয়া নরম কেক।", ingredients: ["পাকা তালের রস", "ময়দা", "ডিম", "মাখন", "চিনি"], allergens: ["গ্লুটেন (Gluten)", "ডিম (Egg)", "দুধ (Milk)"], strict: true },
  { key: "taler-bhapa", name_bn: "তালের ভাপা পিঠা", name_en: "Palm Bhapa Pitha", category: T, price: 340, unit: "৮ পিস", image: IMG.bhapa, seasons: ["shorot", "borsha"], short_bn: "তালের রস মেশানো চালের গুঁড়ায় কলাপাতায় ভাপা।", ingredients: ["পাকা তালের রস", RICE, COCO], strict: true },
  { key: "taler-puli", name_bn: "তালের নারিকেল পুলি", name_en: "Palm Coconut Puli", category: T, price: 360, unit: "১০ পিস", image: IMG.puli, seasons: ["shorot"], short_bn: "তাল-চালের খোলে নারিকেল-গুড়ের পুর।", ingredients: ["পাকা তালের রস", RICE, COCO, GUR], strict: true },
  { key: "taler-payesh", name_bn: "তালের পায়েস", name_en: "Palm Payesh", category: T, price: 400, unit: "১ বাটি (৮০০ গ্রাম)", image: IMG.chitoi, seasons: ["shorot"], short_bn: "সুগন্ধি চাল আর তালের রসের ঘন পায়েস।", ingredients: ["পাকা তালের রস", "কালিজিরা চাল", MILK], allergens: ["দুধ (Milk)"], strict: true },
  { key: "narikel-borfi", name_bn: "নারিকেলের বরফি", name_en: "Coconut Borfi", category: Y, price: 320, unit: "১৬ পিস", image: IMG.nakshi, seasons: ["shorot", "boshonto", "grishma", "hemonto"], occasions: ["eid", "wedding"], short_bn: "কোরানো নারিকেল আর দুধে জমানো বরফি।", ingredients: [COCO, MILK, "চিনি"], allergens: ["নারিকেল (Coconut)", "দুধ (Milk)"] },
  { key: "narikel-sondesh", name_bn: "ঘরে তৈরি নারিকেলের সন্দেশ", name_en: "Coconut Sondesh", category: T, price: 380, unit: "১২ পিস", image: IMG.nakshi, seasons: ["shorot", "hemonto"], occasions: ["wedding", "family_event"], short_bn: "ছানা আর নারিকেলের হাতে গড়া নরম সন্দেশ।", ingredients: ["ছানা", COCO, "চিনি"], allergens: ["দুধ (Milk)"] },
  { key: "shorot-dala", name_bn: "শরতের তাল-পিঠা উৎসব ডালা", name_en: "Autumn Palm Pitha Dala", category: F, price: 1350, unit: "২৫ পিস ডালা", image: IMG.box, seasons: ["shorot"], occasions: ["family_event"], short_bn: "তালের বড়া, তালের পাটিসাপটা, মালপোয়া আর নাড়ুর ডালা।", ingredients: ["পাকা তালের রস", RICE, COCO, GUR], strict: true },
  { key: "shorot-ghee-pitha", name_bn: "ঘিয়ে ভাজা নারিকেল পিঠা", name_en: "Ghee Fried Coconut Pitha", category: T, price: 360, unit: "১২ পিস", image: IMG.puli, seasons: ["shorot", "grishma"], short_bn: "খাঁটি ঘিয়ে ভাজা নারিকেলের পুর দেওয়া পিঠা।", ingredients: ["ময়দা", COCO, "ঘি", "চিনি"], allergens: ["গ্লুটেন (Gluten)", "দুধ (Milk)"] },

  // ─── উৎসব ও অনুষ্ঠান ─────────────────────────────────────────────────────
  { key: "biyer-dala", name_bn: "বিয়ে ও গায়ে হলুদের তত্ত্ব পিঠা ডালা", name_en: "Wedding Tattwa Pitha Dala", category: F, price: 2950, unit: "৫০ পিস সাজানো ডালা", image: IMG.box, seasons: ["sheet", "hemonto", "boshonto"], occasions: ["wedding"], short_bn: "নকশি, ফুল, গোলাপ, ঝিনুক ও চন্দ্রপুলি দিয়ে সাজানো তত্ত্বের ডালা।", ingredients: [RICE, COCO, GUR, "ক্ষীর", "চিনি"], allergens: ["দুধ (Milk)"] },
  { key: "eid-shemai-box", name_bn: "ঈদের সেমাই-পিঠা বক্স", name_en: "Eid Semai & Pitha Box", category: E, price: 1250, unit: "৫ পদ", image: IMG.box, seasons: ["grishma", "borsha"], occasions: ["eid", "family_event"], short_bn: "হাতে কাটা সেমাই, নিমকি, সুজির বরফি, মালপোয়া ও ঝাল পুলি।", ingredients: [RICE, MILK, "সুজি", "ময়দা", "চিনি"], allergens: ["গ্লুটেন (Gluten)", "দুধ (Milk)"] },
];
