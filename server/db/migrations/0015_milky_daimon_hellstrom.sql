ALTER TABLE "shop_items" ADD COLUMN "expiry_enabled" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "shop_items" ADD COLUMN "expiry_days" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "shop_items" ADD CONSTRAINT "shop_items_expiry_days_check" CHECK ("shop_items"."expiry_days" >= 0);--> statement-breakpoint
ALTER TABLE "shop_items" ADD CONSTRAINT "shop_items_expiry_enabled_days_check" CHECK (NOT "shop_items"."expiry_enabled" OR "shop_items"."expiry_days" > 0);