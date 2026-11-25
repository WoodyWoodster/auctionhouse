ALTER TABLE "order" DROP CONSTRAINT "order_dispute_status_valid";--> statement-breakpoint
ALTER TABLE "order" ADD COLUMN "fully_refunded_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "order" ADD CONSTRAINT "order_dispute_status_valid" CHECK ("order"."dispute_status" is null or "dispute_status" in ('inquiry', 'open', 'won', 'lost'));