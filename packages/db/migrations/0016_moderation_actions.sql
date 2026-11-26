ALTER TABLE "report" DROP CONSTRAINT "report_source_valid";--> statement-breakpoint
ALTER TABLE "listing_restriction" ALTER COLUMN "created_by" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "message" ADD COLUMN "held_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "report" ADD CONSTRAINT "report_source_valid" CHECK ("source" in ('user', 'automated', 'appeal'));