CREATE TYPE "public"."site_state" AS ENUM('live', 'coming_soon', 'maintenance');--> statement-breakpoint
CREATE TABLE "site_setting_translations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"site_setting_id" integer NOT NULL,
	"locale" text NOT NULL,
	"ribbon_message" text NOT NULL,
	CONSTRAINT "site_setting_translations_setting_locale_unique" UNIQUE("site_setting_id","locale")
);
--> statement-breakpoint
CREATE TABLE "site_settings" (
	"id" integer PRIMARY KEY NOT NULL,
	"state" "site_state" DEFAULT 'live' NOT NULL,
	"ribbon_enabled" boolean DEFAULT false NOT NULL,
	"updated_by" uuid,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "site_settings_singleton_check" CHECK ("site_settings"."id" = 1)
);
--> statement-breakpoint
ALTER TABLE "roles" ADD COLUMN "site_control_read" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "roles" ADD COLUMN "site_control_update" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "site_setting_translations" ADD CONSTRAINT "site_setting_translations_site_setting_id_site_settings_id_fk" FOREIGN KEY ("site_setting_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_updated_by_users_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
--> statement-breakpoint
INSERT INTO "site_settings" ("id") VALUES (1) ON CONFLICT ("id") DO NOTHING;--> statement-breakpoint
UPDATE "roles" SET "site_control_read" = true WHERE "announcements_read" = true;--> statement-breakpoint
UPDATE "roles" SET "site_control_update" = true WHERE "announcements_create" = true;
