-- Add placeholder images to products for testing

-- Add image to "gracie" product
INSERT INTO "ProductMedia" (id, "productId", url, alt, position)
SELECT 
  'media-gracie-1',
  id,
  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400',
  'gracie product image',
  0
FROM "Product"
WHERE slug = 'gracie'
ON CONFLICT DO NOTHING;

-- Add image to "jeremy zucker" product
INSERT INTO "ProductMedia" (id, "productId", url, alt, position)
SELECT 
  'media-jeremy-1',
  id,
  'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400',
  'jeremy zucker product image',
  0
FROM "Product"
WHERE slug = 'jeremy-zucker'
ON CONFLICT DO NOTHING;

-- Verify images were added
SELECT 
  p.title,
  p.slug,
  pm.url,
  pm.alt
FROM "Product" p
LEFT JOIN "ProductMedia" pm ON p.id = pm."productId"
WHERE p.slug IN ('gracie', 'jeremy-zucker');


