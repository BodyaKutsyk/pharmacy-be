ALTER TABLE "medicine" ADD COLUMN "quantity" integer NOT NULL;--> statement-breakpoint
ALTER TABLE "medicine" ADD COLUMN "dosage" varchar(100);--> statement-breakpoint
ALTER TABLE "medicine" ADD COLUMN "description" text;--> statement-breakpoint
ALTER TABLE "medicine" ADD COLUMN "expiry_date" date;--> statement-breakpoint
ALTER TABLE "medicine" ADD COLUMN "requires_prescription" boolean DEFAULT false NOT NULL;