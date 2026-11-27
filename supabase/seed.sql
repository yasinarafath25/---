-- ============================================================================
-- Seed Data: ঘরোয়া পিঠাঘর (Ghoroa Pithaghor)
-- Authentic Bangladeshi Categories, Seasonal Collections, Delivery Zones & Settings
-- Note: Zero fabricated customer reviews are seeded.
-- ============================================================================

INSERT INTO site_settings (key, value) VALUES
('general', '{
  "business_name_bn": "ঘরোয়া পিঠাঘর",
  "business_name_en": "Ghoroa Pithaghor",
  "tagline_bn": "বাংলার পিঠা, ঘরের ভালোবাসায়",
  "logo_text_bn": "ঘরোয়া পিঠাঘর",
  "phone": "01700-000000 (ডেমো নম্বর)",
  "whatsapp": "8801700000000",
  "email": "hello@ghoroapithaghor.bd",
  "address_bn": "হোম কিচেন অপারেশন — ঢাকা, বাংলাদেশ (অ্যাডমিন প্যানেল থেকে আসল ঠিকানা নির্ধারণযোগ্য)",
  "business_hours_bn": "প্রতিদিন সকাল ৮:৩০ – রাত ৯:৩০",
  "facebook_url": "https://facebook.com",
  "instagram_url": "https://instagram.com",
  "announcement_bn": "শীতকালীন খেজুর গুড়ের ভাপা ও পাটিসাপটা পিঠার অর্ডার চলছে • ঢাকা সেন্ট্রালে ১,৫০০৳+ অর্ডারে ফ্রি ডেলিভারি!",
  "announcement_active": true,
  "currency": "BDT",
  "default_language": "bn",
  "default_prep_hours": 4,
  "enable_cod": true,
  "enable_bkash": true,
  "enable_nagad": true,
  "enable_sslcommerz": true
}'::jsonb)
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;

INSERT INTO categories (slug, name_bn, name_en, description_bn, description_en, image_url, banner_url, sort_order, is_active, is_featured) VALUES
('winter-pitha', 'শীতকালীন পিঠা', 'Winter Pitha', 'নতুন আতপ চাল, ঝোলা ও পাটালি খেজুর গুড় এবং তাজা নারিকেলে তৈরি গ্রামবাংলার শীতের পিঠা।', 'Steamed and syrup-soaked winter delicacies crafted with fresh rice flour and date palm jaggery.', '/images/products/bhapa-pitha.jpg', '/images/banners/seasonal-winter.jpg', 1, TRUE, TRUE),
('traditional-pitha', 'ঐতিহ্যবাহী পিঠা', 'Traditional Pitha', 'নকশি পিঠা, বেনি পিঠা, ঝুরি পিঠা ও ঘরোয়া মিষ্টান্নসহ আবহমান বাংলার ঐতিহ্যবাহী পিঠা।', 'Hand-carved Nakshi pitha, braided Beni pitha, Jhuri pitha, and classic village rice sweets.', '/images/products/nakshi-pitha.jpg', '/images/story-clay-stove.jpg', 2, TRUE, TRUE),
('year-round-pitha', 'সারা বছরের পিঠা', 'Summer & Year-Round Pitha', 'সারা বছর চায়ের আড্ডা ও অতিথি আপ্যায়নের জন্য মচমচে ও সুস্বাদু ঘরোয়া পিঠা।', 'Crisp and delightful homemade pithas prepared fresh throughout the year.', '/images/products/teler-pakan-pitha.jpg', '/images/hero-bengali-kitchen.jpg', 3, TRUE, TRUE),
('eid-special', 'ঈদ স্পেশাল', 'Eid Special', 'ঈদুল ফিতর ও ঈদুল আজহার পারিবারিক দাওয়াত ও প্রিয়জনকে উপহারের বিশেষ পিঠা ও মিষ্টান্ন।', 'Curated Eid platters, gift boxes, and pre-order celebration trays.', '/images/products/gift-box.jpg', '/images/products/gift-box.jpg', 4, TRUE, TRUE),
('festival-specials', 'উৎসব স্পেশাল', 'Festival Specials', 'পহেলা বৈশাখ, নবান্ন উৎসব, গায়ে হলুদ ও পারিবারিক আয়োজনের বিশেষ ডালা ও প্যাকেজ।', 'Pohela Boishakh, Nabanna harvest festival, and family wedding celebration platters.', '/images/products/puli-pitha.jpg', '/images/banners/seasonal-winter.jpg', 5, TRUE, TRUE),
('homemade-cakes', 'ঘরে তৈরি কেক', 'Homemade Cakes', 'প্রিজারভেটিভমুক্ত খাঁটি মাখন, ডিম ও চকলেটে ঘরে বেক করা জন্মদিন ও টি-কেক।', 'Preservative-free homemade birthday cakes, customized celebration cakes, and tea cakes.', '/images/products/homemade-cake.jpg', '/images/products/homemade-cake.jpg', 6, TRUE, TRUE),
('special-packages', 'স্পেশাল প্যাকেজ ও গিফট বক্স', 'Special Packages', 'পরিবার ও প্রিয়জনদের জন্য সাজানো ফ্যামিলি পিঠা বক্স, শীতকালীন কম্বো ও উৎসব গিফট বক্স।', 'Family Pitha Boxes, Winter Combos, and Traditional Bengali Gift Boxes.', '/images/products/gift-box.jpg', '/images/products/gift-box.jpg', 7, TRUE, TRUE)
ON CONFLICT (slug) DO NOTHING;
