ALTER TABLE "verifications" DROP CONSTRAINT "verifications_failure_reason_check";--> statement-breakpoint
UPDATE "verifications" SET "success" = true, "failure_reason" = NULL WHERE "failure_reason" = 'already_claimed';--> statement-breakpoint
ALTER TABLE "verifications" ALTER COLUMN "failure_reason" SET DATA TYPE text;--> statement-breakpoint
DROP TYPE "public"."verification_failure_reason";--> statement-breakpoint
CREATE TYPE "public"."verification_failure_reason" AS ENUM('invalid_security_code', 'invalid_segment', 'invalidated_segment', 'invalidated_unit');--> statement-breakpoint
ALTER TABLE "verifications" ALTER COLUMN "failure_reason" SET DATA TYPE "public"."verification_failure_reason" USING "failure_reason"::"public"."verification_failure_reason";--> statement-breakpoint
ALTER TABLE "verifications" ADD CONSTRAINT "verifications_failure_reason_check" CHECK (("verifications"."success" AND "verifications"."failure_reason" IS NULL) OR (NOT "verifications"."success" AND "verifications"."failure_reason" IS NOT NULL));
