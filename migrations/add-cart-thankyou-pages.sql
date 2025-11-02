-- Migration: Add cart and thankyou page types
-- Run this in Supabase SQL Editor

-- Step 1: Add new enum values to PageType
ALTER TYPE "PageType" ADD VALUE IF NOT EXISTS 'cart';
ALTER TYPE "PageType" ADD VALUE IF NOT EXISTS 'thankyou';

-- Step 1.5: Add metadataJson column to Page table
ALTER TABLE "Page" ADD COLUMN IF NOT EXISTS "metadataJson" JSONB DEFAULT '{}'::jsonb;

-- Step 2: Create cart and thankyou pages for existing shops
DO $$
DECLARE
  shop_record RECORD;
BEGIN
  FOR shop_record IN SELECT id, handle FROM "Shop"
  LOOP
    -- Create cart page (insert after main, before checkout)
    INSERT INTO "Page" (id, "shopId", type, title, slug, "sectionsJson", "isPublished", "createdAt", "updatedAt")
    VALUES (
      'cart-' || shop_record.id,
      shop_record.id,
      'cart'::"PageType",
      'Shopping Cart',
      'cart',
      '[]'::jsonb,
      false,
      NOW(),
      NOW()
    )
    ON CONFLICT ("shopId", slug) DO NOTHING;

    -- Create thankyou page (insert after checkout)
    INSERT INTO "Page" (id, "shopId", type, title, slug, "sectionsJson", "isPublished", "createdAt", "updatedAt")
    VALUES (
      'thankyou-' || shop_record.id,
      shop_record.id,
      'thankyou'::"PageType",
      'Thank You',
      'thank-you',
      '[{
        "id": "thankyou-default",
        "type": "thankyou",
        "order": 0,
        "enabled": true,
        "config": {
          "title": "Thank You for Your Order!",
          "message": "We''ve received your order and will process it shortly. You''ll receive a confirmation email soon.",
          "showOrderSummary": true
        }
      }]'::jsonb,
      false,
      NOW(),
      NOW()
    )
    ON CONFLICT ("shopId", slug) DO NOTHING;
  END LOOP;
END $$;

-- Step 3: Verify
SELECT 
  s.handle as shop_handle,
  p.type as page_type,
  p.title,
  p.slug,
  p."isPublished"
FROM "Page" p
JOIN "Shop" s ON p."shopId" = s.id
ORDER BY s.handle, 
  CASE p.type
    WHEN 'main' THEN 1
    WHEN 'custom' THEN 2
    WHEN 'cart' THEN 3
    WHEN 'checkout' THEN 4
    WHEN 'thankyou' THEN 5
  END;
