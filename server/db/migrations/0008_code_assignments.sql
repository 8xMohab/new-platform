CREATE TYPE "public"."code_assignment_status" AS ENUM('active', 'revoked');--> statement-breakpoint
CREATE TABLE "code_assignments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"segment_id" uuid NOT NULL,
	"code_slot" integer NOT NULL,
	"unit_number" integer NOT NULL,
	"status" "code_assignment_status" DEFAULT 'active' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid NOT NULL,
	"revoked_at" timestamp with time zone,
	"revoked_by" uuid,
	CONSTRAINT "code_assignments_segment_code_slot_unique" UNIQUE("segment_id","code_slot"),
	CONSTRAINT "code_assignments_code_slot_check" CHECK ("code_assignments"."code_slot" > 0),
	CONSTRAINT "code_assignments_unit_number_check" CHECK ("code_assignments"."unit_number" > 0),
	CONSTRAINT "code_assignments_revoked_check" CHECK (("code_assignments"."status" = 'active' AND "code_assignments"."revoked_at" IS NULL AND "code_assignments"."revoked_by" IS NULL) OR ("code_assignments"."status" = 'revoked' AND "code_assignments"."revoked_at" IS NOT NULL AND "code_assignments"."revoked_by" IS NOT NULL))
);
--> statement-breakpoint
ALTER TABLE "code_assignments" ADD CONSTRAINT "code_assignments_segment_id_segments_id_fk" FOREIGN KEY ("segment_id") REFERENCES "public"."segments"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "code_assignments" ADD CONSTRAINT "code_assignments_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "code_assignments" ADD CONSTRAINT "code_assignments_revoked_by_users_id_fk" FOREIGN KEY ("revoked_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "code_assignments_segment_unit_active_unique" ON "code_assignments" USING btree ("segment_id","unit_number") WHERE "code_assignments"."status" = 'active';