-- Migration Step 2: Create cart and thankyou pages
-- Run this SECOND in Supabase SQL Editor (after Step 1)

-- Create cart and thankyou pages for existing shops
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

-- Verify pages were created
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


