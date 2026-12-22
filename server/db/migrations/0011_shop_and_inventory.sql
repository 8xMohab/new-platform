ALTER TABLE "roles" ADD COLUMN "user_inventory_update" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "shop_items" ADD COLUMN "image_media_id" uuid;--> statement-breakpoint
ALTER TABLE "shop_items" ADD CONSTRAINT "shop_items_image_media_id_media_id_fk" FOREIGN KEY ("image_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;