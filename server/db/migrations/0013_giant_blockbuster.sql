CREATE TYPE "public"."claim_status" AS ENUM('active', 'revoked');--> statement-breakpoint
ALTER TYPE "public"."loyalty_transaction_type" ADD VALUE 'claim_revocation';--> statement-breakpoint
CREATE TABLE "code_replacement_batches" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"segment_id" uuid NOT NULL,
	"created_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "claims" DROP CONSTRAINT "claims_segment_unit_unique";--> statement-breakpoint
ALTER TABLE "items" ADD COLUMN "redundancy_enabled" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "items" ADD COLUMN "redundancy_percentage" integer DEFAULT 10 NOT NULL;--> statement-breakpoint
ALTER TABLE "segments" ADD COLUMN "code_quantity" integer;--> statement-breakpoint
UPDATE "segments" SET "code_quantity" = "quantity" + ceil("quantity" * 10.0 / 100)::integer;--> statement-breakpoint
ALTER TABLE "segments" ALTER COLUMN "code_quantity" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "claims" ADD COLUMN "status" "claim_status" DEFAULT 'active' NOT NULL;--> statement-breakpoint
ALTER TABLE "claims" ADD COLUMN "revoked_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "claims" ADD COLUMN "revoked_by" uuid;--> statement-breakpoint
ALTER TABLE "claims" ADD COLUMN "revocation_reason" text;--> statement-breakpoint
ALTER TABLE "code_assignments" ADD COLUMN "replaced_assignment_id" uuid;--> statement-breakpoint
ALTER TABLE "code_assignments" ADD COLUMN "replacement_batch_id" uuid;--> statement-breakpoint
ALTER TABLE "roles" ADD COLUMN "verifications_revoke" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "code_replacement_batches" ADD CONSTRAINT "code_replacement_batches_segment_id_segments_id_fk" FOREIGN KEY ("segment_id") REFERENCES "public"."segments"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "code_replacement_batches" ADD CONSTRAINT "code_replacement_batches_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "code_replacement_batches_segment_id_idx" ON "code_replacement_batches" USING btree ("segment_id");--> statement-breakpoint
ALTER TABLE "claims" ADD CONSTRAINT "claims_revoked_by_users_id_fk" FOREIGN KEY ("revoked_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "code_assignments" ADD CONSTRAINT "code_assignments_replaced_assignment_id_code_assignments_id_fk" FOREIGN KEY ("replaced_assignment_id") REFERENCES "public"."code_assignments"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "code_assignments" ADD CONSTRAINT "code_assignments_replacement_batch_id_code_replacement_batches_id_fk" FOREIGN KEY ("replacement_batch_id") REFERENCES "public"."code_replacement_batches"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "claims_segment_unit_active_unique" ON "claims" USING btree ("segment_id","unit_number") WHERE "claims"."status" = 'active';--> statement-breakpoint
ALTER TABLE "items" ADD CONSTRAINT "items_redundancy_percentage_check" CHECK ("items"."redundancy_percentage" >= 0 and "items"."redundancy_percentage" <= 100);--> statement-breakpoint
ALTER TABLE "items" ADD CONSTRAINT "items_redundancy_enabled_percentage_check" CHECK (not "items"."redundancy_enabled" or "items"."redundancy_percentage" > 0);--> statement-breakpoint
ALTER TABLE "segments" ADD CONSTRAINT "segments_code_quantity_check" CHECK ("segments"."code_quantity" >= "segments"."quantity");--> statement-breakpoint
ALTER TABLE "claims" ADD CONSTRAINT "claims_revoked_check" CHECK (("claims"."status" = 'active' AND "claims"."revoked_at" IS NULL AND "claims"."revoked_by" IS NULL AND "claims"."revocation_reason" IS NULL) OR ("claims"."status" = 'revoked' AND "claims"."revoked_at" IS NOT NULL AND "claims"."revoked_by" IS NOT NULL));