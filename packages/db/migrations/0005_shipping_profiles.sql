CREATE TABLE "shipping_profile" (
	"id" text PRIMARY KEY NOT NULL,
	"seller_id" text NOT NULL,
	"name" text NOT NULL,
	"price_minor_units" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "shipping_profile_price_not_negative" CHECK ("shipping_profile"."price_minor_units" >= 0)
);
--> statement-breakpoint
ALTER TABLE "listing" ADD COLUMN "shipping_profile_id" text;--> statement-breakpoint
ALTER TABLE "shipping_profile" ADD CONSTRAINT "shipping_profile_seller_id_seller_id_fk" FOREIGN KEY ("seller_id") REFERENCES "public"."seller"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "shipping_profile_seller_name_idx" ON "shipping_profile" USING btree ("seller_id","name");--> statement-breakpoint
ALTER TABLE "listing" ADD CONSTRAINT "listing_shipping_profile_id_shipping_profile_id_fk" FOREIGN KEY ("shipping_profile_id") REFERENCES "public"."shipping_profile"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "listing_shipping_profile_idx" ON "listing" USING btree ("shipping_profile_id");