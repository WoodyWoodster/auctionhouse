CREATE TABLE "fee_rule" (
	"id" text PRIMARY KEY NOT NULL,
	"region" text,
	"vertical_id" text,
	"rate_basis_points" integer NOT NULL,
	"minimum_minor_units" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "fee_rule_region_valid" CHECK ("fee_rule"."region" is null or "region" in ('US', 'UK', 'EU')),
	CONSTRAINT "fee_rule_rate_valid" CHECK ("fee_rule"."rate_basis_points" between 0 and 10000),
	CONSTRAINT "fee_rule_minimum_not_negative" CHECK ("fee_rule"."minimum_minor_units" >= 0)
);
--> statement-breakpoint
ALTER TABLE "fee_rule" ADD CONSTRAINT "fee_rule_vertical_id_vertical_id_fk" FOREIGN KEY ("vertical_id") REFERENCES "public"."vertical"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "fee_rule_scope_idx" ON "fee_rule" USING btree (coalesce("region", ''),coalesce("vertical_id", ''));--> statement-breakpoint
INSERT INTO "fee_rule" ("id", "region", "vertical_id", "rate_basis_points", "minimum_minor_units") VALUES
	('launch-default', NULL, NULL, 700, 50);
