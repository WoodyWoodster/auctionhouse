CREATE TABLE "account_suspension" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"statement_of_reasons" text NOT NULL,
	"suspended_by" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"lifted_by" text,
	"lift_note" text,
	"lifted_at" timestamp with time zone,
	CONSTRAINT "account_suspension_lift_recorded" CHECK (("account_suspension"."lifted_at" is null) = ("account_suspension"."lifted_by" is null) and ("account_suspension"."lifted_at" is null) = ("account_suspension"."lift_note" is null))
);
--> statement-breakpoint
ALTER TABLE "listing" DROP CONSTRAINT "listing_status_valid";--> statement-breakpoint
ALTER TABLE "account_suspension" ADD CONSTRAINT "account_suspension_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "account_suspension" ADD CONSTRAINT "account_suspension_suspended_by_user_id_fk" FOREIGN KEY ("suspended_by") REFERENCES "public"."user"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "account_suspension" ADD CONSTRAINT "account_suspension_lifted_by_user_id_fk" FOREIGN KEY ("lifted_by") REFERENCES "public"."user"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "account_suspension_active_idx" ON "account_suspension" USING btree ("user_id") WHERE "account_suspension"."lifted_at" is null;--> statement-breakpoint
CREATE INDEX "account_suspension_user_idx" ON "account_suspension" USING btree ("user_id","created_at");--> statement-breakpoint
ALTER TABLE "listing" ADD CONSTRAINT "listing_status_valid" CHECK ("status" in ('draft', 'active', 'sold', 'removed', 'suspended'));