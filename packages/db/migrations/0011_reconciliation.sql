CREATE TABLE "reconciliation_run" (
	"id" text PRIMARY KEY NOT NULL,
	"window_start" timestamp with time zone NOT NULL,
	"window_end" timestamp with time zone NOT NULL,
	"transaction_count" integer NOT NULL,
	"drift_count" integer NOT NULL,
	"drift" jsonb NOT NULL,
	"fees_minor_units" integer NOT NULL,
	"unattributed_fees_minor_units" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
