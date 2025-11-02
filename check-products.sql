-- Check if there are any products in the database
SELECT 
  p.id,
  p.title,
  p.slug,
  p.status,
  p."priceCents",
  s.handle as shop_handle
FROM "Product" p
JOIN "Shop" s ON p."shopId" = s.id
WHERE s.handle = 'demo'
LIMIT 10;


