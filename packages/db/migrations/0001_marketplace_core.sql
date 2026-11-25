CREATE TABLE "ledger_entry" (
	"id" text PRIMARY KEY NOT NULL,
	"order_id" text NOT NULL,
	"sub_order_id" text,
	"type" text NOT NULL,
	"currency" text NOT NULL,
	"amount_minor_units" integer NOT NULL,
	"stripe_object_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "ledger_entry_type_valid" CHECK ("type" in ('charge', 'commission', 'transfer', 'refund', 'transfer_reversal', 'processing_fee'))
);
--> statement-breakpoint
CREATE TABLE "listing" (
	"id" text PRIMARY KEY NOT NULL,
	"seller_id" text NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"condition" text NOT NULL,
	"status" text NOT NULL,
	"currency" text NOT NULL,
	"price_minor_units" integer NOT NULL,
	"shipping_minor_units" integer NOT NULL,
	"quantity" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "listing_condition_valid" CHECK ("condition" in ('new', 'made_to_order', 'used')),
	CONSTRAINT "listing_status_valid" CHECK ("status" in ('draft', 'active', 'sold', 'removed')),
	CONSTRAINT "listing_currency_valid" CHECK ("currency" in ('usd', 'gbp', 'eur')),
	CONSTRAINT "listing_price_positive" CHECK ("listing"."price_minor_units" > 0),
	CONSTRAINT "listing_shipping_not_negative" CHECK ("listing"."shipping_minor_units" >= 0),
	CONSTRAINT "listing_quantity_not_negative" CHECK ("listing"."quantity" >= 0)
);
--> statement-breakpoint
CREATE TABLE "listing_image" (
	"id" text PRIMARY KEY NOT NULL,
	"listing_id" text NOT NULL,
	"storage_key" text NOT NULL,
	"position" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "order" (
	"id" text PRIMARY KEY NOT NULL,
	"buyer_id" text NOT NULL,
	"status" text NOT NULL,
	"currency" text NOT NULL,
	"total_minor_units" integer NOT NULL,
	"attempt" integer DEFAULT 1 NOT NULL,
	"stripe_checkout_session_id" text,
	"stripe_payment_intent_id" text,
	"stripe_charge_id" text,
	"paid_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "order_stripe_checkout_session_id_unique" UNIQUE("stripe_checkout_session_id"),
	CONSTRAINT "order_stripe_payment_intent_id_unique" UNIQUE("stripe_payment_intent_id"),
	CONSTRAINT "order_stripe_charge_id_unique" UNIQUE("stripe_charge_id"),
	CONSTRAINT "order_status_valid" CHECK ("status" in ('pending', 'paid', 'cancelled')),
	CONSTRAINT "order_currency_valid" CHECK ("currency" in ('usd', 'gbp', 'eur')),
	CONSTRAINT "order_total_positive" CHECK ("order"."total_minor_units" > 0)
);
--> statement-breakpoint
CREATE TABLE "order_line" (
	"id" text PRIMARY KEY NOT NULL,
	"sub_order_id" text NOT NULL,
	"listing_id" text NOT NULL,
	"hold_id" text NOT NULL,
	"title_snapshot" text NOT NULL,
	"quantity" integer NOT NULL,
	"unit_price_minor_units" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "order_line_hold_id_unique" UNIQUE("hold_id"),
	CONSTRAINT "order_line_quantity_positive" CHECK ("order_line"."quantity" > 0)
);
--> statement-breakpoint
CREATE TABLE "seller" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"display_name" text NOT NULL,
	"region" text NOT NULL,
	"trader_status" text NOT NULL,
	"stripe_account_id" text,
	"transfers_active" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "seller_user_id_unique" UNIQUE("user_id"),
	CONSTRAINT "seller_stripe_account_id_unique" UNIQUE("stripe_account_id"),
	CONSTRAINT "seller_region_valid" CHECK ("region" in ('US', 'UK', 'EU')),
	CONSTRAINT "seller_trader_status_valid" CHECK ("trader_status" in ('private', 'trader'))
);
--> statement-breakpoint
CREATE TABLE "stripe_event" (
	"id" text PRIMARY KEY NOT NULL,
	"type" text NOT NULL,
	"received_at" timestamp with time zone DEFAULT now() NOT NULL,
	"processed_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "sub_order" (
	"id" text PRIMARY KEY NOT NULL,
	"order_id" text NOT NULL,
	"seller_id" text NOT NULL,
	"status" text NOT NULL,
	"items_minor_units" integer NOT NULL,
	"shipping_minor_units" integer NOT NULL,
	"commission_minor_units" integer NOT NULL,
	"seller_transfer_minor_units" integer NOT NULL,
	"stripe_transfer_id" text,
	"tracking_number" text,
	"shipped_at" timestamp with time zone,
	"delivered_at" timestamp with time zone,
	"paid_out_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "sub_order_stripe_transfer_id_unique" UNIQUE("stripe_transfer_id"),
	CONSTRAINT "sub_order_status_valid" CHECK ("status" in ('pending', 'paid', 'shipped', 'delivered', 'paid_out', 'refunded', 'cancelled')),
	CONSTRAINT "sub_order_split_exact" CHECK ("sub_order"."commission_minor_units" + "sub_order"."seller_transfer_minor_units" = "sub_order"."items_minor_units" + "sub_order"."shipping_minor_units"),
	CONSTRAINT "sub_order_amounts_not_negative" CHECK ("sub_order"."commission_minor_units" >= 0 and "sub_order"."seller_transfer_minor_units" >= 0)
);
--> statement-breakpoint
ALTER TABLE "ledger_entry" ADD CONSTRAINT "ledger_entry_order_id_order_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."order"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ledger_entry" ADD CONSTRAINT "ledger_entry_sub_order_id_sub_order_id_fk" FOREIGN KEY ("sub_order_id") REFERENCES "public"."sub_order"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "listing" ADD CONSTRAINT "listing_seller_id_seller_id_fk" FOREIGN KEY ("seller_id") REFERENCES "public"."seller"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "listing_image" ADD CONSTRAINT "listing_image_listing_id_listing_id_fk" FOREIGN KEY ("listing_id") REFERENCES "public"."listing"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order" ADD CONSTRAINT "order_buyer_id_user_id_fk" FOREIGN KEY ("buyer_id") REFERENCES "public"."user"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_line" ADD CONSTRAINT "order_line_sub_order_id_sub_order_id_fk" FOREIGN KEY ("sub_order_id") REFERENCES "public"."sub_order"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_line" ADD CONSTRAINT "order_line_listing_id_listing_id_fk" FOREIGN KEY ("listing_id") REFERENCES "public"."listing"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "seller" ADD CONSTRAINT "seller_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sub_order" ADD CONSTRAINT "sub_order_order_id_order_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."order"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sub_order" ADD CONSTRAINT "sub_order_seller_id_seller_id_fk" FOREIGN KEY ("seller_id") REFERENCES "public"."seller"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "ledger_entry_order_idx" ON "ledger_entry" USING btree ("order_id");--> statement-breakpoint
CREATE UNIQUE INDEX "ledger_entry_stripe_object_idx" ON "ledger_entry" USING btree ("type","stripe_object_id");--> statement-breakpoint
CREATE INDEX "listing_seller_idx" ON "listing" USING btree ("seller_id");--> statement-breakpoint
CREATE INDEX "listing_status_created_idx" ON "listing" USING btree ("status","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "listing_image_position_idx" ON "listing_image" USING btree ("listing_id","position");--> statement-breakpoint
CREATE INDEX "order_buyer_idx" ON "order" USING btree ("buyer_id");--> statement-breakpoint
CREATE INDEX "order_line_sub_order_idx" ON "order_line" USING btree ("sub_order_id");--> statement-breakpoint
CREATE UNIQUE INDEX "sub_order_order_seller_idx" ON "sub_order" USING btree ("order_id","seller_id");--> statement-breakpoint
CREATE INDEX "sub_order_seller_idx" ON "sub_order" USING btree ("seller_id");