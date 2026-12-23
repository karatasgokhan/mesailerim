DROP TABLE "settings" CASCADE;--> statement-breakpoint
DROP TABLE "shift_templates" CASCADE;--> statement-breakpoint
ALTER TABLE "entries" DROP COLUMN "start_minute";--> statement-breakpoint
ALTER TABLE "entries" DROP COLUMN "end_minute";--> statement-breakpoint
ALTER TABLE "entries" DROP COLUMN "break_minutes";--> statement-breakpoint
ALTER TABLE "entries" DROP COLUMN "note";