CREATE TABLE "funnel_daily" (
	"day" date NOT NULL,
	"event" text NOT NULL,
	"vertical_id" text DEFAULT '' NOT NULL,
	"count" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "funnel_daily_day_event_vertical_id_pk" PRIMARY KEY("day","event","vertical_id"),
	CONSTRAINT "funnel_daily_event_valid" CHECK ("event" in ('listing_view', 'add_to_cart'))
);
