CREATE TABLE "tax_threshold" (
	"id" text PRIMARY KEY NOT NULL,
	"country" text NOT NULL,
	"state" text,
	"sales_minor_units" integer,
	"transaction_count" integer,
	CONSTRAINT "tax_threshold_has_a_limit" CHECK ("tax_threshold"."sales_minor_units" is not null or "tax_threshold"."transaction_count" is not null)
);
--> statement-breakpoint
ALTER TABLE "order" ADD COLUMN "shipping_name" text;--> statement-breakpoint
ALTER TABLE "order" ADD COLUMN "shipping_line1" text;--> statement-breakpoint
ALTER TABLE "order" ADD COLUMN "shipping_line2" text;--> statement-breakpoint
ALTER TABLE "order" ADD COLUMN "shipping_city" text;--> statement-breakpoint
ALTER TABLE "order" ADD COLUMN "shipping_state" text;--> statement-breakpoint
ALTER TABLE "order" ADD COLUMN "shipping_postal_code" text;--> statement-breakpoint
ALTER TABLE "order" ADD COLUMN "shipping_country" text;--> statement-breakpoint
CREATE UNIQUE INDEX "tax_threshold_jurisdiction_idx" ON "tax_threshold" USING btree ("country",coalesce("state", ''));--> statement-breakpoint
CREATE INDEX "order_tax_exposure_idx" ON "order" USING btree ("shipping_country","shipping_state","paid_at");--> statement-breakpoint
INSERT INTO "tax_threshold" ("id", "country", "state", "sales_minor_units", "transaction_count") VALUES
	('us-default', 'US', NULL, 10000000, 200);
