// Finds a free-licensed real photo on Wikimedia Commons for each pitha in
// src/lib/seed-catalog-extra.ts. Only reads search metadata — no images are
// downloaded here. Writes scripts/pitha-photos.json for review.
// Usage: node scripts/find-pitha-photos.mjs
import { writeFileSync } from "node:fs";

const UA = { "User-Agent": "PithaCatalogBot/1.0 (image licence lookup)" };

// key → [search queries (Bangla & English), words that must appear in title/description]
const Q = {
  "chitoi-shutki": [["চিতই পিঠা", "chitoi pitha", "chitai pitha"], ["চিতই", "chitoi", "chitai"]],
  "rosh-pitha": [["রস চিতই", "রসের পিঠা", "dudh chitoi", "rosh pitha"], ["রস", "rosh", "dudh chit"]],
  "dim-chitoi": [["ডিম চিতই", "dim chitoi", "egg chitoi"], ["ডিম", "dim", "egg"]],
  "dudh-puli": [["দুধ পুলি", "dudh puli pitha"], ["দুধ পুলি", "dudh puli"]],
  "kheer-puli": [["ক্ষীর পুলি", "kheer puli", "khir puli"], ["ক্ষীর", "kheer", "khir"]],
  chandrapuli: [["চন্দ্রপুলি", "chandrapuli", "chandra puli"], ["চন্দ্র", "chandra"]],
  gokul: [["গোকুল পিঠা", "gokul pitha"], ["গোকুল", "gokul"]],
  malpua: [["মালপোয়া", "malpua", "malpoa"], ["মালপো", "malpu", "malpo"]],
  "mug-pakon": [["মুগ পাকন", "mug pakon pitha", "moong pakan"], ["মুগ", "mug", "moong"]],
  jamai: [["জামাই পিঠা", "jamai pitha"], ["জামাই", "jamai"]],
  chui: [["চুই পিঠা", "চুষি পিঠা", "chui pitha", "chushi pitha"], ["চুই", "চুষি", "chui", "chushi"]],
  "hate-semai": [["হাতে কাটা সেমাই", "সেমাই পিঠা", "hate kata semai"], ["সেমাই", "semai"]],
  chita: [["ছিটা পিঠা", "chita pitha", "chitta ruti"], ["ছিটা", "chita"]],
  pata: [["পাতা পিঠা", "পাতাপিঠা", "pata pitha", "leaf pitha"], ["পাতা", "pata"]],
  kuli: [["কুলি পিঠা", "kuli pitha"], ["কুলি", "kuli"]],
  dhupi: [["ধুপি পিঠা", "dhupi pitha", "bhapa pitha"], ["ধুপি", "dhupi", "ভাপা", "bhapa"]],
  "bhaja-puli": [["ভাজা পুলি", "puli pitha fried", "puli pitha"], ["পুলি", "puli"]],
  "jhal-puli": [["ঝাল পুলি", "মাংস পুলি", "jhal puli", "nimki puli"], ["ঝাল", "jhal", "পুলি", "puli"]],
  chapri: [["চাপড়ি পিঠা", "chapri pitha", "chal er ruti"], ["চাপড়ি", "chapri", "ruti", "রুটি"]],
  "gur-payesh": [["পায়েস", "নলেন গুড়ের পায়েস", "payesh", "payesh nolen gur"], ["পায়েস", "payesh", "payas"]],
  "labanga-latika": [["লবঙ্গ লতিকা", "labanga latika", "lobongo lotika"], ["লবঙ্গ", "labang", "lobong"]],
  gajor: [["গাজরের হালুয়া", "gajar halwa", "carrot pitha"], ["গাজর", "gajar", "carrot"]],
  "khoi-moa": [["খইয়ের মোয়া", "khoi moa", "khoi"], ["খই", "khoi"]],
  ful: [["ফুল পিঠা", "phool pitha", "flower pitha"], ["ফুল", "phool", "flower"]],
  golap: [["গোলাপ পিঠা", "golap pitha", "rose pitha"], ["গোলাপ", "golap", "rose"]],
  jhinuk: [["ঝিনুক পিঠা", "jhinuk pitha"], ["ঝিনুক", "jhinuk"]],
  fuljhuri: [["ফুলঝুরি পিঠা", "phuljhuri pitha", "jhuri pitha"], ["ঝুরি", "jhuri"]],
  "chaitra-dala": [["পিঠা উৎসব", "pitha utsab", "pitha festival"], ["পিঠা", "pitha"]],
  "mishti-jhuri": [["ঝুরি পিঠা", "jhuri pitha"], ["ঝুরি", "jhuri"]],
  khasta: [["খাস্তা", "khasta", "nimki"], ["খাস্তা", "khasta"]],
  "atar-malpua": [["আটার মালপোয়া", "malpua", "malpoa"], ["মালপো", "malpu", "malpo"]],
  "til-naru": [["তিলের নাড়ু", "til naru", "til laddu"], ["তিল", "til"]],
  "muri-moa": [["মুড়ির মোয়া", "muri moa", "murir moa"], ["মুড়ি", "muri"]],
  "chira-moa": [["চিড়ার মোয়া", "chira moa", "chirer moa"], ["চিড়া", "chira", "chire"]],
  "aam-patishapta": [["পাটিসাপটা", "patishapta"], ["পাটিসাপটা", "patishapta", "patisapta"]],
  "aam-dudh": [["আম দুধ", "aam dudh", "mango milk"], ["আম", "aam", "mango"]],
  "aam-malpua": [["মালপোয়া", "malpua"], ["মালপো", "malpu"]],
  "kathal-bhapa": [["কাঁঠালের পিঠা", "kathal pitha", "jackfruit pitha"], ["কাঁঠাল", "kathal", "jackfruit"]],
  "kathal-bora": [["কাঁঠালের বড়া", "kathal bora", "jackfruit fritter"], ["কাঁঠাল", "kathal", "jackfruit"]],
  bibikhana: [["বিবিখানা", "bibikhana pitha"], ["বিবিখানা", "bibikhana"]],
  chach: [["ছাঁচ পিঠা", "chach pitha", "sandesh mould"], ["ছাঁচ", "chach"]],
  "narikel-naru": [["নারকেল নাড়ু", "নারিকেলের নাড়ু", "narkel naru", "coconut naru"], ["নাড়ু", "naru", "nadu"]],
  suji: [["সুজির পিঠা", "suji pitha", "sooji pitha"], ["সুজি", "suji", "sooji"]],
  "suji-borfi": [["সুজির বরফি", "suji barfi", "sooji barfi"], ["বরফি", "barfi", "borfi"]],
  "boishakhi-dala": [["পহেলা বৈশাখ খাবার", "pohela boishakh food", "pahela baishakh"], ["বৈশাখ", "boishakh", "baishakh"]],
  "shorbot-pitha-box": [["দুধ পিঠা", "dudh pitha", "milk pitha"], ["দুধ", "dudh", "milk"]],
  "pakan-rosh": [["পাকান পিঠা", "pakan pitha", "pakon pitha"], ["পাকান", "পাকন", "pakan", "pakon"]],
  "atar-teler": [["তেলের পিঠা", "teler pitha", "pua pitha"], ["তেল", "teler", "pua", "পোয়া"]],
  "daler-bora": [["ডালের বড়া", "dal bora", "lentil fritter"], ["ডাল", "dal", "lentil"]],
  "mug-jhal": [["মুগ ডালের বড়া", "moong dal pakora", "mug dal"], ["মুগ", "moong", "mung"]],
  nimki: [["নিমকি", "nimki"], ["নিমকি", "nimki"]],
  "chaler-ruti": [["চালের রুটি", "chaler ruti", "rice flour roti"], ["রুটি", "ruti", "roti"]],
  sabudana: [["সাবুদানা", "sabudana"], ["সাবু", "sabu"]],
  kola: [["কলার পিঠা", "kolar bora", "banana fritter"], ["কলা", "kola", "banana"]],
  kumra: [["কুমড়ার বড়া", "pumpkin fritter", "kumro"], ["কুমড়", "pumpkin", "kumr"]],
  "khichuri-pitha-box": [["তেলের পিঠা", "pitha bangladesh"], ["পিঠা", "pitha"]],
  "taler-bora": [["তালের বড়া", "tal er bora"], ["তাল", "tal"]],
  "taler-patishapta": [["তালের পাটিসাপটা", "পাটিসাপটা", "patishapta"], ["পাটিসাপটা", "patishapta"]],
  "taler-malpua": [["তালের মালপোয়া", "তালের পিঠা", "tal pitha"], ["তাল", "tal"]],
  "taler-ruti": [["তালের রুটি", "তালের পিঠা", "palm pitha"], ["তাল", "tal", "palm"]],
  "taler-kheer": [["তালের ক্ষীর", "তালের পায়েস", "tal kheer"], ["তাল", "tal"]],
  "taler-cake": [["তালের কেক", "palm cake", "tal cake"], ["তাল", "tal", "palm"]],
  "taler-bhapa": [["তালের পিঠা", "tal pitha"], ["তাল", "tal"]],
  "taler-puli": [["তালের পুলি", "তালের পিঠা"], ["তাল", "tal"]],
  "taler-payesh": [["তালের পায়েস", "tal payesh"], ["তাল", "tal"]],
  "narikel-borfi": [["নারকেলের বরফি", "coconut barfi", "narkel barfi"], ["বরফি", "barfi", "নারকেল", "coconut"]],
  "narikel-sondesh": [["নারকেলের সন্দেশ", "সন্দেশ", "sandesh"], ["সন্দেশ", "sandesh", "sondesh"]],
  "shorot-dala": [["তালের পিঠা", "tal pitha"], ["তাল", "tal"]],
  "shorot-ghee-pitha": [["নারকেলের পিঠা", "coconut pitha"], ["নারকেল", "নারিকেল", "coconut"]],
  "biyer-dala": [["বিয়ের তত্ত্ব", "gaye holud", "biyer tattwa", "bengali wedding sweets"], ["তত্ত্ব", "holud", "হলুদ", "tattwa", "wedding", "বিয়ে"]],
  "eid-shemai-box": [["সেমাই", "eid semai", "shemai"], ["সেমাই", "semai", "shemai"]],
};

const strip = (s) => (s ?? "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Polite: one request every ~1.5 s, back off and retry when rate-limited.
async function search(q) {
  const url = `https://commons.wikimedia.org/w/api.php?action=query&format=json&maxlag=5&generator=search&gsrnamespace=6&gsrlimit=15&gsrsearch=${encodeURIComponent(q)}&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=1200`;
  for (let attempt = 0; attempt < 6; attempt++) {
    await sleep(1500 + attempt * 5000);
    const res = await fetch(url, { headers: UA });
    const text = await res.text();
    try {
      const j = JSON.parse(text);
      if (j.error) throw new Error(j.error.code);
      return Object.values(j.query?.pages ?? {}).sort((a, b) => a.index - b.index);
    } catch {
      console.warn(`  … rate-limited, waiting (${q})`);
    }
  }
  return [];
}

const used = new Set();
const out = {};
for (const [key, [queries, words]] of Object.entries(Q)) {
  let pick = null;
  for (const q of queries) {
    for (const p of await search(q)) {
      const ii = p.imageinfo?.[0];
      if (!ii || !/image\/(jpeg|png|webp)/.test(ii.mime) || ii.width < 600 || used.has(p.title)) continue;
      const m = ii.extmetadata ?? {};
      const hay = `${p.title} ${strip(m.ImageDescription?.value)}`.toLowerCase();
      if (!words.some((w) => hay.includes(w.toLowerCase()))) continue;
      const lic = m.LicenseShortName?.value ?? "";
      if (!/^(CC0|CC BY|CC BY-SA|Public domain|PD)/i.test(lic)) continue;
      pick = {
        title: p.title,
        page: ii.descriptionurl,
        image: ii.thumburl ?? ii.url,
        width: ii.thumbwidth ?? ii.width,
        height: ii.thumbheight ?? ii.height,
        license: lic,
        licenseUrl: m.LicenseUrl?.value ?? null,
        artist: strip(m.Artist?.value) || "Wikimedia Commons contributor",
        query: q,
      };
      break;
    }
    if (pick) break;
  }
  if (pick) used.add(pick.title);
  out[key] = pick;
  console.log(`${pick ? "✓" : "✗"} ${key.padEnd(20)} ${pick ? `${pick.title} [${pick.license}]` : "— not found"}`);
}
writeFileSync("scripts/pitha-photos.json", JSON.stringify(out, null, 2));
const found = Object.values(out).filter(Boolean).length;
console.log(`\n${found}/${Object.keys(Q).length} found → scripts/pitha-photos.json`);
