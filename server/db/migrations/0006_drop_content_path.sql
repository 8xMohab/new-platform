ALTER TABLE "review_translations" DROP CONSTRAINT "review_translations_content_path_unique";--> statement-breakpoint
ALTER TABLE "product_translations" DROP COLUMN "content_path";--> statement-breakpoint
ALTER TABLE "review_translations" DROP COLUMN "content_path";