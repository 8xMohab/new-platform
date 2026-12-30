CREATE TABLE "verification_proofs" (
	"token_hash" text PRIMARY KEY NOT NULL,
	"segment_id" uuid NOT NULL,
	"unit_number" integer NOT NULL,
	"code_slot" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"consumed_at" timestamp with time zone,
	CONSTRAINT "verification_proofs_unit_number_check" CHECK ("verification_proofs"."unit_number" > 0),
	CONSTRAINT "verification_proofs_code_slot_check" CHECK ("verification_proofs"."code_slot" > 0)
);
--> statement-breakpoint
ALTER TABLE "verification_proofs" ADD CONSTRAINT "verification_proofs_segment_id_segments_id_fk" FOREIGN KEY ("segment_id") REFERENCES "public"."segments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "verification_proofs_expires_at_idx" ON "verification_proofs" USING btree ("expires_at");