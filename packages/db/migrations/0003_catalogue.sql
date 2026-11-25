CREATE EXTENSION IF NOT EXISTS pg_trgm;--> statement-breakpoint
CREATE TABLE "attribute_definition" (
	"id" text PRIMARY KEY NOT NULL,
	"vertical_id" text NOT NULL,
	"category_id" text,
	"key" text NOT NULL,
	"label" text NOT NULL,
	"type" text NOT NULL,
	"required" boolean DEFAULT false NOT NULL,
	"facetable" boolean DEFAULT false NOT NULL,
	"options" jsonb,
	"unit" text,
	"min" integer,
	"max" integer,
	"position" integer NOT NULL,
	CONSTRAINT "attribute_definition_type_valid" CHECK ("type" in ('choice', 'number', 'text', 'year')),
	CONSTRAINT "attribute_definition_choice_has_options" CHECK ("attribute_definition"."type" <> 'choice' or jsonb_array_length("attribute_definition"."options") > 0)
);
--> statement-breakpoint
CREATE TABLE "category" (
	"id" text PRIMARY KEY NOT NULL,
	"vertical_id" text NOT NULL,
	"parent_id" text,
	"name" text NOT NULL,
	"position" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "condition_grade" (
	"vertical_id" text NOT NULL,
	"id" text NOT NULL,
	"label" text NOT NULL,
	"description" text NOT NULL,
	"condition" text NOT NULL,
	"position" integer NOT NULL,
	CONSTRAINT "condition_grade_vertical_id_id_pk" PRIMARY KEY("vertical_id","id"),
	CONSTRAINT "condition_grade_condition_valid" CHECK ("condition" in ('new', 'made_to_order', 'used'))
);
--> statement-breakpoint
CREATE TABLE "vertical" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"description" text NOT NULL,
	"declaration" text,
	"min_photos" integer DEFAULT 0 NOT NULL,
	"position" integer NOT NULL,
	"enabled" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
ALTER TABLE "listing" ADD COLUMN "vertical_id" text;--> statement-breakpoint
ALTER TABLE "listing" ADD COLUMN "category_id" text;--> statement-breakpoint
ALTER TABLE "listing" ADD COLUMN "condition_grade" text;--> statement-breakpoint
ALTER TABLE "listing" ADD COLUMN "attributes" jsonb DEFAULT '{}'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "listing" ADD COLUMN "declaration_accepted_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "attribute_definition" ADD CONSTRAINT "attribute_definition_vertical_id_vertical_id_fk" FOREIGN KEY ("vertical_id") REFERENCES "public"."vertical"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "attribute_definition" ADD CONSTRAINT "attribute_definition_category_id_category_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."category"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "category" ADD CONSTRAINT "category_vertical_id_vertical_id_fk" FOREIGN KEY ("vertical_id") REFERENCES "public"."vertical"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "category" ADD CONSTRAINT "category_parent_id_category_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."category"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "condition_grade" ADD CONSTRAINT "condition_grade_vertical_id_vertical_id_fk" FOREIGN KEY ("vertical_id") REFERENCES "public"."vertical"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "attribute_definition_scope_key_idx" ON "attribute_definition" USING btree ("vertical_id",coalesce("category_id", ''),"key");--> statement-breakpoint
CREATE INDEX "category_vertical_idx" ON "category" USING btree ("vertical_id");--> statement-breakpoint
ALTER TABLE "listing" ADD CONSTRAINT "listing_vertical_id_vertical_id_fk" FOREIGN KEY ("vertical_id") REFERENCES "public"."vertical"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "listing" ADD CONSTRAINT "listing_category_id_category_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."category"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "listing" ADD CONSTRAINT "listing_condition_grade_fk" FOREIGN KEY ("vertical_id","condition_grade") REFERENCES "public"."condition_grade"("vertical_id","id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "listing_vertical_status_idx" ON "listing" USING btree ("vertical_id","status");--> statement-breakpoint
CREATE INDEX "listing_category_idx" ON "listing" USING btree ("category_id" text_pattern_ops);--> statement-breakpoint
CREATE INDEX "listing_attributes_idx" ON "listing" USING gin ("attributes");--> statement-breakpoint
CREATE INDEX "listing_search_idx" ON "listing" USING gin (to_tsvector('english', "title" || ' ' || "description"));--> statement-breakpoint
CREATE INDEX "listing_title_trgm_idx" ON "listing" USING gin ("title" gin_trgm_ops);--> statement-breakpoint
INSERT INTO "vertical" ("id", "name", "description", "declaration", "min_photos", "position") VALUES
	('handmade', 'Handmade', 'Things made, designed or restored by the person selling them.', 'I made or designed this item myself, or it is a vintage item I am reselling.', 1, 0),
	('fashion', 'Fashion', 'Secondhand and independent clothing, shoes and accessories.', NULL, 1, 1),
	('music-gear', 'Music gear', 'New, used and vintage instruments and the gear around them.', NULL, 1, 2);--> statement-breakpoint
INSERT INTO "category" ("id", "vertical_id", "parent_id", "name", "position") VALUES
	('handmade/ceramics', 'handmade', NULL, 'Ceramics', 0),
	('handmade/jewellery', 'handmade', NULL, 'Jewellery', 1),
	('handmade/jewellery/rings', 'handmade', 'handmade/jewellery', 'Rings', 0),
	('handmade/jewellery/necklaces', 'handmade', 'handmade/jewellery', 'Necklaces', 1),
	('handmade/jewellery/earrings', 'handmade', 'handmade/jewellery', 'Earrings', 2),
	('handmade/home-decor', 'handmade', NULL, 'Home decor', 2),
	('handmade/art-prints', 'handmade', NULL, 'Art and prints', 3),
	('handmade/textiles', 'handmade', NULL, 'Textiles', 4),
	('handmade/other', 'handmade', NULL, 'Everything else', 5),
	('fashion/womens-clothing', 'fashion', NULL, 'Women''s clothing', 0),
	('fashion/womens-clothing/tops', 'fashion', 'fashion/womens-clothing', 'Tops', 0),
	('fashion/womens-clothing/dresses', 'fashion', 'fashion/womens-clothing', 'Dresses', 1),
	('fashion/womens-clothing/outerwear', 'fashion', 'fashion/womens-clothing', 'Outerwear', 2),
	('fashion/womens-clothing/bottoms', 'fashion', 'fashion/womens-clothing', 'Trousers and skirts', 3),
	('fashion/mens-clothing', 'fashion', NULL, 'Men''s clothing', 1),
	('fashion/mens-clothing/tops', 'fashion', 'fashion/mens-clothing', 'Tops', 0),
	('fashion/mens-clothing/outerwear', 'fashion', 'fashion/mens-clothing', 'Outerwear', 1),
	('fashion/mens-clothing/bottoms', 'fashion', 'fashion/mens-clothing', 'Trousers and shorts', 2),
	('fashion/shoes', 'fashion', NULL, 'Shoes', 2),
	('fashion/bags', 'fashion', NULL, 'Bags', 3),
	('fashion/accessories', 'fashion', NULL, 'Accessories', 4),
	('music-gear/guitars', 'music-gear', NULL, 'Guitars', 0),
	('music-gear/guitars/electric', 'music-gear', 'music-gear/guitars', 'Electric guitars', 0),
	('music-gear/guitars/acoustic', 'music-gear', 'music-gear/guitars', 'Acoustic guitars', 1),
	('music-gear/guitars/bass', 'music-gear', 'music-gear/guitars', 'Bass guitars', 2),
	('music-gear/effects-pedals', 'music-gear', NULL, 'Effects and pedals', 1),
	('music-gear/amps', 'music-gear', NULL, 'Amps', 2),
	('music-gear/keyboards-synths', 'music-gear', NULL, 'Keyboards and synths', 3),
	('music-gear/drums', 'music-gear', NULL, 'Drums and percussion', 4),
	('music-gear/pro-audio', 'music-gear', NULL, 'Pro audio', 5);--> statement-breakpoint
INSERT INTO "condition_grade" ("vertical_id", "id", "label", "description", "condition", "position") VALUES
	('handmade', 'new', 'New', 'Finished and ready to ship.', 'new', 0),
	('handmade', 'made-to-order', 'Made to order', 'Made after the order is placed.', 'made_to_order', 1),
	('handmade', 'pre-owned', 'Vintage or pre-owned', 'Has had a previous owner.', 'used', 2),
	('fashion', 'new-with-tags', 'New with tags', 'Unworn, with the original tags attached.', 'new', 0),
	('fashion', 'like-new', 'Like new', 'Worn once or twice with no visible wear.', 'used', 1),
	('fashion', 'good', 'Good', 'Gently worn, with minor signs of wear.', 'used', 2),
	('fashion', 'fair', 'Fair', 'Clearly worn, with flaws shown in the photos.', 'used', 3),
	('music-gear', 'brand-new', 'Brand new', 'Unplayed, in original packaging.', 'new', 0),
	('music-gear', 'mint', 'Mint', 'Used, but indistinguishable from new.', 'used', 1),
	('music-gear', 'excellent', 'Excellent', 'Light cosmetic wear and fully working.', 'used', 2),
	('music-gear', 'very-good', 'Very good', 'Visible cosmetic wear and fully working.', 'used', 3),
	('music-gear', 'good', 'Good', 'Heavy cosmetic wear, but everything works.', 'used', 4),
	('music-gear', 'fair', 'Fair', 'Works, with faults described in the listing.', 'used', 5),
	('music-gear', 'non-functioning', 'Non-functioning', 'Does not work properly. For parts or repair.', 'used', 6);--> statement-breakpoint
INSERT INTO "attribute_definition" ("id", "vertical_id", "category_id", "key", "label", "type", "required", "facetable", "options", "unit", "min", "max", "position") VALUES
	('handmade:material', 'handmade', NULL, 'material', 'Main material', 'text', false, true, NULL, NULL, NULL, NULL, 0),
	('handmade:processing_days', 'handmade', NULL, 'processing_days', 'Days to make and ship', 'number', false, false, NULL, 'days', 1, 180, 1),
	('handmade/ceramics:dishwasher_safe', 'handmade', 'handmade/ceramics', 'dishwasher_safe', 'Dishwasher safe', 'choice', false, true, '["Yes", "No"]'::jsonb, NULL, NULL, NULL, 2),
	('handmade/jewellery:metal', 'handmade', 'handmade/jewellery', 'metal', 'Metal', 'choice', false, true, '["Sterling silver", "Gold", "Gold-filled", "Brass", "Copper", "Other"]'::jsonb, NULL, NULL, NULL, 3),
	('fashion:brand', 'fashion', NULL, 'brand', 'Brand', 'text', true, true, NULL, NULL, NULL, NULL, 4),
	('fashion:colour', 'fashion', NULL, 'colour', 'Colour', 'choice', false, true, '["Black", "White", "Grey", "Brown", "Beige", "Red", "Orange", "Yellow", "Green", "Blue", "Purple", "Pink", "Multicolour"]'::jsonb, NULL, NULL, NULL, 5),
	('fashion:era', 'fashion', NULL, 'era', 'Era', 'choice', false, true, '["Modern", "Y2K", "1990s", "1980s", "1970s", "Pre-1970"]'::jsonb, NULL, NULL, NULL, 6),
	('fashion/womens-clothing:size', 'fashion', 'fashion/womens-clothing', 'size', 'Size', 'choice', true, true, '["XXS", "XS", "S", "M", "L", "XL", "XXL", "One size"]'::jsonb, NULL, NULL, NULL, 7),
	('fashion/mens-clothing:size', 'fashion', 'fashion/mens-clothing', 'size', 'Size', 'choice', true, true, '["XXS", "XS", "S", "M", "L", "XL", "XXL", "One size"]'::jsonb, NULL, NULL, NULL, 8),
	('fashion/shoes:us_size', 'fashion', 'fashion/shoes', 'us_size', 'US shoe size', 'number', true, true, NULL, NULL, 1, 20, 9),
	('music-gear:brand', 'music-gear', NULL, 'brand', 'Brand', 'text', true, true, NULL, NULL, NULL, NULL, 10),
	('music-gear:model', 'music-gear', NULL, 'model', 'Model', 'text', false, false, NULL, NULL, NULL, NULL, 11),
	('music-gear:year', 'music-gear', NULL, 'year', 'Year made', 'year', false, false, NULL, NULL, NULL, NULL, 12),
	('music-gear/guitars:handedness', 'music-gear', 'music-gear/guitars', 'handedness', 'Handedness', 'choice', true, true, '["Right-handed", "Left-handed"]'::jsonb, NULL, NULL, NULL, 13),
	('music-gear/guitars:finish', 'music-gear', 'music-gear/guitars', 'finish', 'Finish', 'text', false, false, NULL, NULL, NULL, NULL, 14),
	('music-gear/guitars/electric:pickup_configuration', 'music-gear', 'music-gear/guitars/electric', 'pickup_configuration', 'Pickup configuration', 'choice', false, true, '["SSS", "HSS", "HH", "HSH", "P90", "Other"]'::jsonb, NULL, NULL, NULL, 15),
	('music-gear/effects-pedals:effect_type', 'music-gear', 'music-gear/effects-pedals', 'effect_type', 'Effect type', 'choice', true, true, '["Overdrive", "Distortion", "Fuzz", "Delay", "Reverb", "Modulation", "Compressor", "Other"]'::jsonb, NULL, NULL, NULL, 16),
	('music-gear/amps:amp_type', 'music-gear', 'music-gear/amps', 'amp_type', 'Amp type', 'choice', false, true, '["Tube", "Solid state", "Modelling", "Hybrid"]'::jsonb, NULL, NULL, NULL, 17),
	('music-gear/amps:wattage', 'music-gear', 'music-gear/amps', 'wattage', 'Power', 'number', false, false, NULL, 'W', 1, 5000, 18);--> statement-breakpoint
UPDATE "listing" SET
	"vertical_id" = 'handmade',
	"category_id" = 'handmade/other',
	"condition_grade" = CASE "condition" WHEN 'new' THEN 'new' WHEN 'made_to_order' THEN 'made-to-order' ELSE 'pre-owned' END;--> statement-breakpoint
ALTER TABLE "listing" ALTER COLUMN "vertical_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "listing" ALTER COLUMN "category_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "listing" ALTER COLUMN "condition_grade" SET NOT NULL;
