-- Add Page and FormSubmission tables

-- Create PageType enum
CREATE TYPE "PageType" AS ENUM ('main', 'checkout', 'custom');

-- Create Page table
CREATE TABLE "Page" (
    "id" TEXT NOT NULL,
    "shopId" TEXT NOT NULL,
    "type" "PageType" NOT NULL DEFAULT 'custom',
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "sectionsJson" JSONB NOT NULL,
    "isPublished" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Page_pkey" PRIMARY KEY ("id")
);

-- Create FormSubmission table
CREATE TABLE "FormSubmission" (
    "id" TEXT NOT NULL,
    "shopId" TEXT NOT NULL,
    "pageId" TEXT,
    "sectionId" TEXT,
    "dataJson" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FormSubmission_pkey" PRIMARY KEY ("id")
);

-- Create unique constraint
CREATE UNIQUE INDEX "Page_shopId_slug_key" ON "Page"("shopId", "slug");

-- Create indexes
CREATE INDEX "Page_shopId_idx" ON "Page"("shopId");
CREATE INDEX "FormSubmission_shopId_idx" ON "FormSubmission"("shopId");
CREATE INDEX "FormSubmission_createdAt_idx" ON "FormSubmission"("createdAt");

-- Add foreign key constraints
ALTER TABLE "Page" ADD CONSTRAINT "Page_shopId_fkey" FOREIGN KEY ("shopId") REFERENCES "Shop"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "FormSubmission" ADD CONSTRAINT "FormSubmission_shopId_fkey" FOREIGN KEY ("shopId") REFERENCES "Shop"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Create default main and checkout pages for existing shops
INSERT INTO "Page" ("id", "shopId", "type", "title", "slug", "sectionsJson", "isPublished", "createdAt", "updatedAt")
SELECT 
    'page_main_' || "id",
    "id",
    'main',
    'Home',
    'home',
    '[]'::jsonb,
    true,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
FROM "Shop";

INSERT INTO "Page" ("id", "shopId", "type", "title", "slug", "sectionsJson", "isPublished", "createdAt", "updatedAt")
SELECT 
    'page_checkout_' || "id",
    "id",
    'checkout',
    'Checkout',
    'checkout',
    '[]'::jsonb,
    true,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
FROM "Shop";

