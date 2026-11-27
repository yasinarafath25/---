ALTER TABLE "products" ADD COLUMN "seasons" text[] DEFAULT '{}'::text[] NOT NULL;--> statement-breakpoint
ALTER TABLE "products" ADD COLUMN "occasions" text[] DEFAULT '{}'::text[] NOT NULL;
--> statement-breakpoint
-- Backfill starter products (only where still empty, so admin edits are kept)
UPDATE "products" SET "seasons" = ARRAY['hemonto','sheet']::text[] WHERE "id" = 'prod-bhapa-pitha' AND cardinality("seasons") = 0;--> statement-breakpoint
UPDATE "products" SET "seasons" = ARRAY['sheet','hemonto']::text[] WHERE "id" = 'prod-patishapta' AND cardinality("seasons") = 0;--> statement-breakpoint
UPDATE "products" SET "seasons" = ARRAY['sheet','hemonto']::text[] WHERE "id" = 'prod-dudh-chitoi' AND cardinality("seasons") = 0;--> statement-breakpoint
UPDATE "products" SET "seasons" = ARRAY['sheet','hemonto']::text[] WHERE "id" = 'prod-puli-pitha' AND cardinality("seasons") = 0;--> statement-breakpoint
UPDATE "products" SET "seasons" = ARRAY['sheet']::text[] WHERE "id" = 'prod-nakshi-pitha' AND cardinality("seasons") = 0;--> statement-breakpoint
UPDATE "products" SET "seasons" = ARRAY['sheet']::text[] WHERE "id" = 'prod-winter-box' AND cardinality("seasons") = 0;--> statement-breakpoint
UPDATE "products" SET "seasons" = ARRAY['borsha']::text[] WHERE "id" = 'prod-jhuri-pakan' AND cardinality("seasons") = 0;--> statement-breakpoint
UPDATE "products" SET "seasons" = ARRAY['hemonto','grishma']::text[] WHERE "id" = 'prod-nabanna-dala' AND cardinality("seasons") = 0;--> statement-breakpoint
UPDATE "products" SET "occasions" = ARRAY['eid','family_event']::text[] WHERE "id" = 'prod-eid-gift-box' AND cardinality("occasions") = 0;--> statement-breakpoint
UPDATE "products" SET "occasions" = ARRAY['wedding','poush_sankranti']::text[] WHERE "id" = 'prod-nakshi-pitha' AND cardinality("occasions") = 0;--> statement-breakpoint
UPDATE "products" SET "occasions" = ARRAY['wedding']::text[] WHERE "id" = 'prod-beni-jhuri' AND cardinality("occasions") = 0;--> statement-breakpoint
UPDATE "products" SET "occasions" = ARRAY['boishakh','nabanna']::text[] WHERE "id" = 'prod-nabanna-dala' AND cardinality("occasions") = 0;--> statement-breakpoint
UPDATE "products" SET "occasions" = ARRAY['poush_sankranti','family_event']::text[] WHERE "id" = 'prod-winter-box' AND cardinality("occasions") = 0;--> statement-breakpoint
UPDATE "products" SET "occasions" = ARRAY['poush_sankranti']::text[] WHERE "id" = 'prod-bhapa-pitha' AND cardinality("occasions") = 0;--> statement-breakpoint
UPDATE "products" SET "occasions" = ARRAY['poush_sankranti']::text[] WHERE "id" = 'prod-patishapta' AND cardinality("occasions") = 0;--> statement-breakpoint
UPDATE "products" SET "occasions" = ARRAY['birthday','wedding']::text[] WHERE "id" = 'prod-custom-cake' AND cardinality("occasions") = 0;--> statement-breakpoint
UPDATE "products" SET "occasions" = ARRAY['birthday','family_event']::text[] WHERE "id" = 'prod-tea-cake' AND cardinality("occasions") = 0;
