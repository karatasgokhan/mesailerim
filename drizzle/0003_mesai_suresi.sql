ALTER TABLE "entries" ADD COLUMN "minutes" smallint;--> statement-breakpoint
-- Eski kayıtların net süresi (bitiş - başlangıç - mola; gece vardiyası ertesi güne taşar).
UPDATE "entries" SET "minutes" = (("end_minute" - "start_minute" + 1440) % 1440) - "break_minutes";--> statement-breakpoint
ALTER TABLE "entries" ALTER COLUMN "minutes" SET NOT NULL;
