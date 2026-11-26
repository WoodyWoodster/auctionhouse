CREATE TABLE "region_config" (
	"region" text PRIMARY KEY NOT NULL,
	"enabled" boolean DEFAULT false NOT NULL,
	"currency" text NOT NULL,
	"seller_country" text NOT NULL,
	"ship_to_countries" jsonb NOT NULL,
	CONSTRAINT "region_config_region_valid" CHECK ("region" in ('US', 'UK', 'EU')),
	CONSTRAINT "region_config_currency_valid" CHECK ("currency" in ('usd', 'gbp', 'eur'))
);
--> statement-breakpoint
INSERT INTO "region_config" ("region", "enabled", "currency", "seller_country", "ship_to_countries") VALUES
	('US', true, 'usd', 'US', '["US"]'::jsonb),
	('UK', false, 'gbp', 'GB', '["GB"]'::jsonb),
	('EU', false, 'eur', 'IE', '[]'::jsonb);
