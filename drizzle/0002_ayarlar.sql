CREATE TABLE "settings" (
	"user_id" text PRIMARY KEY NOT NULL,
	"weekly_threshold_minutes" smallint NOT NULL,
	"overtime_multiplier" numeric(4, 2) NOT NULL,
	"weekly_rest_multiplier" numeric(4, 2) NOT NULL,
	"holiday_multiplier" numeric(4, 2) NOT NULL,
	"weekly_rest_day" smallint NOT NULL,
	"hourly_wage" numeric(10, 2),
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "settings" ADD CONSTRAINT "settings_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;