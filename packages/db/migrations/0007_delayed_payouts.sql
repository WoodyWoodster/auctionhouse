ALTER TABLE "sub_order" DROP CONSTRAINT "sub_order_status_valid";--> statement-breakpoint
ALTER TABLE "sub_order" ADD COLUMN "delivery_source" text;--> statement-breakpoint
ALTER TABLE "sub_order" ADD COLUMN "problem_reported_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "sub_order" ADD COLUMN "problem_description" text;--> statement-breakpoint
ALTER TABLE "sub_order" ADD CONSTRAINT "sub_order_delivery_source_valid" CHECK ("sub_order"."delivery_source" is null or "delivery_source" in ('buyer', 'carrier', 'timeout'));--> statement-breakpoint
ALTER TABLE "sub_order" ADD CONSTRAINT "sub_order_status_valid" CHECK ("status" in ('pending', 'paid', 'shipped', 'delivered', 'problem_reported', 'paying_out', 'paid_out', 'refunding', 'refunded', 'cancelled'));