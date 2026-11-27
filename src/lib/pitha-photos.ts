/**
 * Real pitha photos from Wikimedia Commons (free licences — attribution required).
 * Files live in public/images/pitha/<key>.jpg (800×600, cropped). Credits are shown
 * on /about#photo-credits. Keys are extra-pitha keys or original product slugs; pitha without an entry
 * fall back to a sample photo.
 * Generated from scripts/pitha-photos.json after a manual visual check.
 */
export interface PithaPhotoCredit {
  title: string;
  page: string;
  artist: string;
  license: string;
  licenseUrl: string | null;
}

export const PITHA_PHOTOS: Record<string, PithaPhotoCredit> = {
  "aam-dudh": {
    "title": "Mango Pitha",
    "page": "https://commons.wikimedia.org/wiki/File:Mango_Pitha.jpg",
    "artist": "Jhuma Patra",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "aam-malpua": {
    "title": "Coconut and Banana Malpua",
    "page": "https://commons.wikimedia.org/wiki/File:Coconut_and_Banana_Malpua.jpg",
    "artist": "Sangram Keshari Senapati",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "aam-patishapta": {
    "title": "Patishapta with kheer - Berhampore 01",
    "page": "https://commons.wikimedia.org/wiki/File:Patishapta_with_kheer_-_Berhampore_01.jpg",
    "artist": "Random4556",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "atar-malpua": {
    "title": "Malpua sweet in Kolkata, India",
    "page": "https://commons.wikimedia.org/wiki/File:Malpua_sweet_in_Kolkata,_India.jpg",
    "artist": "Ravi Dwivedi",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "atar-teler": {
    "title": "তেলের পিঠা",
    "page": "https://commons.wikimedia.org/wiki/File:%E0%A6%A4%E0%A7%87%E0%A6%B2%E0%A7%87%E0%A6%B0_%E0%A6%AA%E0%A6%BF%E0%A6%A0%E0%A6%BE.jpg",
    "artist": "এম. এম রাফসান জামান",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "bhaja-puli": {
    "title": "ভাজা পুলি পিঠে",
    "page": "https://commons.wikimedia.org/wiki/File:%E0%A6%AD%E0%A6%BE%E0%A6%9C%E0%A6%BE_%E0%A6%AA%E0%A7%81%E0%A6%B2%E0%A6%BF_%E0%A6%AA%E0%A6%BF%E0%A6%A0%E0%A7%87.jpg",
    "artist": "Baibhab saha",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "bibikhana": {
    "title": "Bibikhana Pithe-Home-Kolkata-West Bengal",
    "page": "https://commons.wikimedia.org/wiki/File:Bibikhana_Pithe-Home-Kolkata-West_Bengal.jpg",
    "artist": "Nilanjan Sasmal",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "biyer-dala": {
    "title": "Gaye Holud Bangladesh",
    "page": "https://commons.wikimedia.org/wiki/File:Gaye_Holud_Bangladesh.jpg",
    "artist": "Jubair Bin Iqbal",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "boishakhi-dala": {
    "title": "The Perfect Food for a Bengali New Year",
    "page": "https://commons.wikimedia.org/wiki/File:The_Perfect_Food_for_a_Bengali_New_Year.jpg",
    "artist": "Shayeri Rakshit",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "chach": {
    "title": "ছাঁচ পিঠা",
    "page": "https://commons.wikimedia.org/wiki/File:%E0%A6%9B%E0%A6%BE%E0%A6%81%E0%A6%9A_%E0%A6%AA%E0%A6%BF%E0%A6%A0%E0%A6%BE.jpg",
    "artist": "Mehmamun",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "chaitra-dala": {
    "title": "পিঠা উৎসব",
    "page": "https://commons.wikimedia.org/wiki/File:%E0%A6%AA%E0%A6%BF%E0%A6%A0%E0%A6%BE_%E0%A6%89%E0%A7%8E%E0%A6%B8%E0%A6%AC.jpg",
    "artist": "আশরাফুল নয়ন",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "chaler-ruti": {
    "title": "বাঙালি হাঁসভূনা এবং চালের আটার রুটি",
    "page": "https://commons.wikimedia.org/wiki/File:%E0%A6%AC%E0%A6%BE%E0%A6%99%E0%A6%BE%E0%A6%B2%E0%A6%BF_%E0%A6%B9%E0%A6%BE%E0%A6%81%E0%A6%B8%E0%A6%AD%E0%A7%82%E0%A6%A8%E0%A6%BE_%E0%A6%8F%E0%A6%AC%E0%A6%82_%E0%A6%9A%E0%A6%BE%E0%A6%B2%E0%A7%87%E0%A6%B0_%E0%A6%86%E0%A6%9F%E0%A6%BE%E0%A6%B0_%E0%A6%B0%E0%A7%81%E0%A6%9F%E0%A6%BF.jpg",
    "artist": "Sm faysal",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "chandrapuli": {
    "title": "Balaram-Mullick-Chandrapuli 2",
    "page": "https://commons.wikimedia.org/wiki/File:Balaram-Mullick-Chandrapuli_2.jpg",
    "artist": "অজ্ঞাত",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "chapri": {
    "title": "চাপড়ি পিঠা",
    "page": "https://commons.wikimedia.org/wiki/File:%E0%A6%9A%E0%A6%BE%E0%A6%AA%E0%A6%A1%E0%A6%BC%E0%A6%BF_%E0%A6%AA%E0%A6%BF%E0%A6%A0%E0%A6%BE.jpg",
    "artist": "Sadiikul",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "chita": {
    "title": "ছিটা রুটি ও হাঁস ভুনা",
    "page": "https://commons.wikimedia.org/wiki/File:%E0%A6%9B%E0%A6%BF%E0%A6%9F%E0%A6%BE_%E0%A6%B0%E0%A7%81%E0%A6%9F%E0%A6%BF_%E0%A6%93_%E0%A6%B9%E0%A6%BE%E0%A6%81%E0%A6%B8_%E0%A6%AD%E0%A7%81%E0%A6%A8%E0%A6%BE.jpg",
    "artist": "রিজওয়ান আহমেদ",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "chitoi-shutki": {
    "title": "Chitoi Pitha with Vorta ( চিতই পিঠা )",
    "page": "https://commons.wikimedia.org/wiki/File:Chitoi_Pitha_with_Vorta_(_%E0%A6%9A%E0%A6%BF%E0%A6%A4%E0%A6%87_%E0%A6%AA%E0%A6%BF%E0%A6%A0%E0%A6%BE_).jpg",
    "artist": "Evening42",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "chui": {
    "title": "চুই পিঠা",
    "page": "https://commons.wikimedia.org/wiki/File:%E0%A6%9A%E0%A7%81%E0%A6%87_%E0%A6%AA%E0%A6%BF%E0%A6%A0%E0%A6%BE.jpeg",
    "artist": "Golam Hossen",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0"
  },
  "daler-bora": {
    "title": "Moong daler bora-MA23",
    "page": "https://commons.wikimedia.org/wiki/File:Moong_daler_bora-MA23.jpg",
    "artist": "Rajeeb Dutta",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "dhupi": {
    "title": "ভাপা পিঠা",
    "page": "https://commons.wikimedia.org/wiki/File:%E0%A6%AD%E0%A6%BE%E0%A6%AA%E0%A6%BE_%E0%A6%AA%E0%A6%BF%E0%A6%A0%E0%A6%BE.jpg",
    "artist": "Rocky Masum",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "dim-chitoi": {
    "title": "শীতের চিতই পিঠা 01",
    "page": "https://commons.wikimedia.org/wiki/File:%E0%A6%B6%E0%A7%80%E0%A6%A4%E0%A7%87%E0%A6%B0_%E0%A6%9A%E0%A6%BF%E0%A6%A4%E0%A6%87_%E0%A6%AA%E0%A6%BF%E0%A6%A0%E0%A6%BE_01.jpg",
    "artist": "Shovanmandal2",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "dudh-puli": {
    "title": "Dudh Puli Pitha in West Bengal 01",
    "page": "https://commons.wikimedia.org/wiki/File:Dudh_Puli_Pitha_in_West_Bengal_01.jpg",
    "artist": "Pinakpani",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "eid-shemai-box": {
    "title": "নওয়াবি সেমাই",
    "page": "https://commons.wikimedia.org/wiki/File:%E0%A6%A8%E0%A6%93%E0%A6%AF%E0%A6%BC%E0%A6%BE%E0%A6%AC%E0%A6%BF_%E0%A6%B8%E0%A7%87%E0%A6%AE%E0%A6%BE%E0%A6%87.jpg",
    "artist": "Amana Hossain",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "ful": {
    "title": "নকশি পিঠা, ফুল পিঠা",
    "page": "https://commons.wikimedia.org/wiki/File:%E0%A6%A8%E0%A6%95%E0%A6%B6%E0%A6%BF_%E0%A6%AA%E0%A6%BF%E0%A6%A0%E0%A6%BE,_%E0%A6%AB%E0%A7%81%E0%A6%B2_%E0%A6%AA%E0%A6%BF%E0%A6%A0%E0%A6%BE.jpg",
    "artist": "A.K.M. Mehrab Hossain",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "fuljhuri": {
    "title": "Dim jhuri pitha 01",
    "page": "https://commons.wikimedia.org/wiki/File:Dim_jhuri_pitha_01.jpg",
    "artist": "Mmrsafy",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "gajor": {
    "title": "Delicious Gajar Ka Halwa",
    "page": "https://commons.wikimedia.org/wiki/File:Delicious_Gajar_Ka_Halwa.jpg",
    "artist": "Sharvarism",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "gokul": {
    "title": "GokulPithe-Home-Kolkata-West Bengal-001",
    "page": "https://commons.wikimedia.org/wiki/File:GokulPithe-Home-Kolkata-West_Bengal-001.jpg",
    "artist": "Nilanjan Sasmal",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "golap": {
    "title": "ছাঁচ পিঠা ও গোলাপ ‌পিঠা",
    "page": "https://commons.wikimedia.org/wiki/File:%E0%A6%9B%E0%A6%BE%E0%A6%81%E0%A6%9A_%E0%A6%AA%E0%A6%BF%E0%A6%A0%E0%A6%BE_%E0%A6%93_%E0%A6%97%E0%A7%8B%E0%A6%B2%E0%A6%BE%E0%A6%AA_%E2%80%8C%E0%A6%AA%E0%A6%BF%E0%A6%A0%E0%A6%BE.jpg",
    "artist": "Mehmamun",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "gur-payesh": {
    "title": "Kheer Special",
    "page": "https://commons.wikimedia.org/wiki/File:Kheer_Special.JPG",
    "artist": "Miansari66",
    "license": "Public domain",
    "licenseUrl": null
  },
  "hate-semai": {
    "title": "Vermicelli or Sewai",
    "page": "https://commons.wikimedia.org/wiki/File:Vermicelli_or_Sewai.jpg",
    "artist": "Swayampurna",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "jamai": {
    "title": "ঝাল জামাই ",
    "page": "https://commons.wikimedia.org/wiki/File:%E0%A6%9D%E0%A6%BE%E0%A6%B2_%E0%A6%9C%E0%A6%BE%E0%A6%AE%E0%A6%BE%E0%A6%87_.jpg",
    "artist": "Golam Hossen",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0"
  },
  "jhal-puli": {
    "title": "ঝাল পুলি পিঠা",
    "page": "https://commons.wikimedia.org/wiki/File:%E0%A6%9D%E0%A6%BE%E0%A6%B2_%E0%A6%AA%E0%A7%81%E0%A6%B2%E0%A6%BF_%E0%A6%AA%E0%A6%BF%E0%A6%A0%E0%A6%BE.jpg",
    "artist": "Sadiikul",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "jhinuk": {
    "title": "Jhinuk pitha 03",
    "page": "https://commons.wikimedia.org/wiki/File:Jhinuk_pitha_03.jpg",
    "artist": "Mmrsafy",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "kathal-bhapa": {
    "title": "Enduri Pitha (cropped)",
    "page": "https://commons.wikimedia.org/wiki/File:Enduri_Pitha_(cropped).jpg",
    "artist": "Subhransuphotography",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "kathal-bora": {
    "title": "Halasina Hannina Mulka",
    "page": "https://commons.wikimedia.org/wiki/File:Halasina_Hannina_Mulka.jpg",
    "artist": "Prajna Prabhu",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "khasta": {
    "title": "খাস্তা ডালপুরি",
    "page": "https://commons.wikimedia.org/wiki/File:%E0%A6%96%E0%A6%BE%E0%A6%B8%E0%A7%8D%E0%A6%A4%E0%A6%BE_%E0%A6%A1%E0%A6%BE%E0%A6%B2%E0%A6%AA%E0%A7%81%E0%A6%B0%E0%A6%BF.jpg",
    "artist": "Amana Hossain",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "kheer-puli": {
    "title": "Khir Puli - Kolkata 2015-02-06 5751",
    "page": "https://commons.wikimedia.org/wiki/File:Khir_Puli_-_Kolkata_2015-02-06_5751.JPG",
    "artist": "Biswarup Ganguly",
    "license": "CC BY 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/3.0"
  },
  "khichuri-pitha-box": {
    "title": "তেলের পিঠা মসলা",
    "page": "https://commons.wikimedia.org/wiki/File:%E0%A6%A4%E0%A7%87%E0%A6%B2%E0%A7%87%E0%A6%B0_%E0%A6%AA%E0%A6%BF%E0%A6%A0%E0%A6%BE_%E0%A6%AE%E0%A6%B8%E0%A6%B2%E0%A6%BE.jpg",
    "artist": "Johirpro",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "khoi-moa": {
    "title": "Jaynagarer Moa in West Bengal, India, photo by Yogabrata Chakraborty",
    "page": "https://commons.wikimedia.org/wiki/File:Jaynagarer_Moa_in_West_Bengal,_India,_photo_by_Yogabrata_Chakraborty.jpg",
    "artist": "Billjones94",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "kola": {
    "title": "Kolar Mishti Bora",
    "page": "https://commons.wikimedia.org/wiki/File:Kolar_Mishti_Bora.JPG",
    "artist": "Aindrilachanda",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "kuli": {
    "title": "দুধ কুলি পিঠা",
    "page": "https://commons.wikimedia.org/wiki/File:%E0%A6%A6%E0%A7%81%E0%A6%A7_%E0%A6%95%E0%A7%81%E0%A6%B2%E0%A6%BF_%E0%A6%AA%E0%A6%BF%E0%A6%A0%E0%A6%BE.jpg",
    "artist": "Dolon Prova",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "kumra": {
    "title": "Pumpkin fritters - African Chow 2024-01-18",
    "page": "https://commons.wikimedia.org/wiki/File:Pumpkin_fritters_-_African_Chow_2024-01-18.jpg",
    "artist": "Andy Li",
    "license": "CC0",
    "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en"
  },
  "labanga-latika": {
    "title": "লবঙ্গ লতিকা",
    "page": "https://commons.wikimedia.org/wiki/File:%E0%A6%B2%E0%A6%AC%E0%A6%99%E0%A7%8D%E0%A6%97_%E0%A6%B2%E0%A6%A4%E0%A6%BF%E0%A6%95%E0%A6%BE.jpg",
    "artist": "LIPIKADCOSTA24",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "malpua": {
    "title": "Bengali Holi special sweet dish",
    "page": "https://commons.wikimedia.org/wiki/File:Bengali_Holi_special_sweet_dish.jpg",
    "artist": "Senjuti Dey",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "mishti-jhuri": {
    "title": "Dim jhuri pitha 05",
    "page": "https://commons.wikimedia.org/wiki/File:Dim_jhuri_pitha_05.jpg",
    "artist": "Mmrsafy",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "mochmoche-teler-o-pakan-pitha": {
    "title": "ꠢꠣꠘ꠆ꠖꠦꠡ",
    "page": "https://commons.wikimedia.org/wiki/File:%EA%A0%A2%EA%A0%A3%EA%A0%98%EA%A0%86%EA%A0%96%EA%A0%A6%EA%A0%A1.jpg",
    "artist": "AbuSayeed",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "mug-jhal": {
    "title": "Dall Moong Pakora",
    "page": "https://commons.wikimedia.org/wiki/File:Dall_Moong_Pakora.JPG",
    "artist": "Miansari66",
    "license": "CC0",
    "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en"
  },
  "mug-pakon": {
    "title": "মুগ পাকন",
    "page": "https://commons.wikimedia.org/wiki/File:%E0%A6%AE%E0%A7%81%E0%A6%97_%E0%A6%AA%E0%A6%BE%E0%A6%95%E0%A6%A8.jpeg",
    "artist": "Golam Hossen",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0"
  },
  "muri-moa": {
    "title": "Nakshi Pitha and Murir Moa",
    "page": "https://commons.wikimedia.org/wiki/File:Nakshi_Pitha_and_Murir_Moa.jpg",
    "artist": "Evening42",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "nabanna-o-boishakhi-utsab-dala": {
    "title": "Nabanna prosad,Birbhum",
    "page": "https://commons.wikimedia.org/wiki/File:Nabanna_prosad,Birbhum.jpg",
    "artist": "Arnabnag1999",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "narikel-borfi": {
    "title": "Wiki-cinema indiano a Pisa, coconut barfi – 2025-11-18",
    "page": "https://commons.wikimedia.org/wiki/File:Wiki-cinema_indiano_a_Pisa,_coconut_barfi_%E2%80%93_2025-11-18.jpg",
    "artist": "Dream Indigo",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "narikel-naru": {
    "title": "Narkeler naru",
    "page": "https://commons.wikimedia.org/wiki/File:Narkeler_naru.jpg",
    "artist": "Marajozkee",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "narikel-sondesh": {
    "title": "Bengali Sandesh - 1",
    "page": "https://commons.wikimedia.org/wiki/File:Bengali_Sandesh_-_1.jpg",
    "artist": "Sarkar Sayantan",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "nimki": {
    "title": "Namak paray made at home",
    "page": "https://commons.wikimedia.org/wiki/File:Namak_paray_made_at_home.jpg",
    "artist": "Enterprisevalue1",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "pakan-rosh": {
    "title": "Malpoa pitha",
    "page": "https://commons.wikimedia.org/wiki/File:Malpoa_pitha.jpg",
    "artist": "Ferdous",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "pata": {
    "title": "পাতা পিঠা",
    "page": "https://commons.wikimedia.org/wiki/File:%E0%A6%AA%E0%A6%BE%E0%A6%A4%E0%A6%BE_%E0%A6%AA%E0%A6%BF%E0%A6%A0%E0%A6%BE.jpeg",
    "artist": "Golam Hossen",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0"
  },
  "rosh-pitha": {
    "title": "চিতই পিঠা ও রস",
    "page": "https://commons.wikimedia.org/wiki/File:%E0%A6%9A%E0%A6%BF%E0%A6%A4%E0%A6%87_%E0%A6%AA%E0%A6%BF%E0%A6%A0%E0%A6%BE_%E0%A6%93_%E0%A6%B0%E0%A6%B8.jpg",
    "artist": "IDH2000",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "sabudana": {
    "title": "Sabudana Vada",
    "page": "https://commons.wikimedia.org/wiki/File:Sabudana_Vada.jpg",
    "artist": "Yakshitha",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "shorbot-pitha-box": {
    "title": "দুধ চিতই পিঠা",
    "page": "https://commons.wikimedia.org/wiki/File:%E0%A6%A6%E0%A7%81%E0%A6%A7_%E0%A6%9A%E0%A6%BF%E0%A6%A4%E0%A6%87_%E0%A6%AA%E0%A6%BF%E0%A6%A0%E0%A6%BE.jpg",
    "artist": "রিজওয়ান আহমেদ",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "shorot-dala": {
    "title": "তা‌লের বড়া",
    "page": "https://commons.wikimedia.org/wiki/File:%E0%A6%A4%E0%A6%BE%E2%80%8C%E0%A6%B2%E0%A7%87%E0%A6%B0_%E0%A6%AC%E0%A6%A1%E0%A6%BC%E0%A6%BE.jpg",
    "artist": "Mehmamun",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "shorot-ghee-pitha": {
    "title": "Bhapa Pitha ভাপা পিঠা",
    "page": "https://commons.wikimedia.org/wiki/File:Bhapa_Pitha_%E0%A6%AD%E0%A6%BE%E0%A6%AA%E0%A6%BE_%E0%A6%AA%E0%A6%BF%E0%A6%A0%E0%A6%BE.jpg",
    "artist": "Dolon Prova",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "suji": {
    "title": "Manda Pitha(suji)",
    "page": "https://commons.wikimedia.org/wiki/File:Manda_Pitha(suji).jpg",
    "artist": "Radhadwibedi",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "suji-borfi": {
    "title": "Suji Barfi-Odisha",
    "page": "https://commons.wikimedia.org/wiki/File:Suji_Barfi-Odisha.jpg",
    "artist": "Sushreebbsr",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "taler-bhapa": {
    "title": "Taal pitha",
    "page": "https://commons.wikimedia.org/wiki/File:Taal_pitha.jpg",
    "artist": "Mohowrites",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "taler-bora": {
    "title": "Tal er bora--",
    "page": "https://commons.wikimedia.org/wiki/File:Tal_er_bora--.jpg",
    "artist": "Atudu",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "taler-cake": {
    "title": "Palm Cake - Home Made - Howrah - West Bengal - 025",
    "page": "https://commons.wikimedia.org/wiki/File:Palm_Cake_-_Home_Made_-_Howrah_-_West_Bengal_-_025.jpg",
    "artist": "Debasree1983",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "taler-kheer": {
    "title": "Taler Kheer",
    "page": "https://commons.wikimedia.org/wiki/File:Taler_Kheer.jpg",
    "artist": "Sumit Surai",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0"
  },
  "taler-malpua": {
    "title": "তালের পিঠা",
    "page": "https://commons.wikimedia.org/wiki/File:%E0%A6%A4%E0%A6%BE%E0%A6%B2%E0%A7%87%E0%A6%B0_%E0%A6%AA%E0%A6%BF%E0%A6%A0%E0%A6%BE.jpg",
    "artist": "Mahmudul Hasan",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "taler-patishapta": {
    "title": "Patisapta Pitha (পাটিসাপটা পিঠা) (1)",
    "page": "https://commons.wikimedia.org/wiki/File:Patisapta_Pitha_(%E0%A6%AA%E0%A6%BE%E0%A6%9F%E0%A6%BF%E0%A6%B8%E0%A6%BE%E0%A6%AA%E0%A6%9F%E0%A6%BE_%E0%A6%AA%E0%A6%BF%E0%A6%A0%E0%A6%BE)_(1).jpg",
    "artist": "Nurunnaby Chowdhury (Hasive)",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "taler-payesh": {
    "title": "Homemade Tal atir shasher payesh",
    "page": "https://commons.wikimedia.org/wiki/File:Homemade_Tal_atir_shasher_payesh.jpg",
    "artist": "Sm faysal",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "taler-puli": {
    "title": "তালের পুলি পিঠে Palm Fruit Puli Pithe",
    "page": "https://commons.wikimedia.org/wiki/File:%E0%A6%A4%E0%A6%BE%E0%A6%B2%E0%A7%87%E0%A6%B0_%E0%A6%AA%E0%A7%81%E0%A6%B2%E0%A6%BF_%E0%A6%AA%E0%A6%BF%E0%A6%A0%E0%A7%87_Palm_Fruit_Puli_Pithe.jpg",
    "artist": "Sumasa",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0"
  },
  "til-naru": {
    "title": "Tiler Naru - Kojagari Lakshmi Puja Offering - Bengali Brahman Family - Howrah 20171005173335",
    "page": "https://commons.wikimedia.org/wiki/File:Tiler_Naru_-_Kojagari_Lakshmi_Puja_Offering_-_Bengali_Brahman_Family_-_Howrah_20171005173335.jpg",
    "artist": "Biswarup Ganguly",
    "license": "CC BY 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/3.0"
  }
};
