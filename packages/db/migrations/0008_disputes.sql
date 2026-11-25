ALTER TABLE "ledger_entry" DROP CONSTRAINT "ledger_entry_type_valid";--> statement-breakpoint
ALTER TABLE "order" ADD COLUMN "dispute_status" text;--> statement-breakpoint
ALTER TABLE "order" ADD COLUMN "stripe_dispute_id" text;--> statement-breakpoint
ALTER TABLE "sub_order" ADD COLUMN "payout_reversed_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "order" ADD CONSTRAINT "order_stripe_dispute_id_unique" UNIQUE("stripe_dispute_id");--> statement-breakpoint
ALTER TABLE "ledger_entry" ADD CONSTRAINT "ledger_entry_type_valid" CHECK ("type" in ('charge', 'commission', 'transfer', 'refund', 'transfer_reversal', 'processing_fee', 'dispute'));--> statement-breakpoint
ALTER TABLE "order" ADD CONSTRAINT "order_dispute_status_valid" CHECK ("order"."dispute_status" is null or "dispute_status" in ('open', 'won', 'lost'));