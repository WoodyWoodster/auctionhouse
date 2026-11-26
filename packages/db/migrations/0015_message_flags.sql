ALTER TABLE "message" ADD COLUMN "flagged_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "message" ADD COLUMN "flag_categories" text;--> statement-breakpoint
CREATE INDEX "message_flagged_idx" ON "message" USING btree ("flagged_at") WHERE "message"."flagged_at" is not null;