ALTER TABLE "sub_order" ADD COLUMN "carrier_tracker_id" text;--> statement-breakpoint
ALTER TABLE "sub_order" ADD CONSTRAINT "sub_order_carrier_tracker_id_unique" UNIQUE("carrier_tracker_id");