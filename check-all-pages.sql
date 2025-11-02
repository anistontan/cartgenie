-- Check all pages for demo shop
SELECT 
  p.id,
  p.type,
  p.title,
  p.slug,
  p."isPublished",
  jsonb_array_length(p."sectionsJson") as section_count
FROM "Page" p
JOIN "Shop" s ON p."shopId" = s.id
WHERE s.handle = 'demo'
ORDER BY 
  CASE p.type
    WHEN 'main' THEN 1
    WHEN 'custom' THEN 2
    WHEN 'cart' THEN 3
    WHEN 'checkout' THEN 4
    WHEN 'thankyou' THEN 5
  END;


